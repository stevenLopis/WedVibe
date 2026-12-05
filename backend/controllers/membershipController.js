const crypto = require('crypto');
const Razorpay = require('razorpay');
const Membership = require('../models/Membership');
const Payment = require('../models/Payment');
const User = require('../models/User');
const { MEMBERSHIP_PLANS } = require('../config/plans');
const { createNotification } = require('../services/notificationService');

const isRazorpayConfigured = () =>
  Boolean(
    process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      !process.env.RAZORPAY_KEY_ID.includes('your_key_id')
  );

const getRazorpayClient = () => {
  if (!isRazorpayConfigured()) return null;
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

const getPlans = (req, res) => {
  return res.json({
    success: true,
    plans: Object.values(MEMBERSHIP_PLANS),
    razorpayConfigured: isRazorpayConfigured(),
  });
};

const getMyMembership = async (req, res, next) => {
  try {
    let membership = await Membership.findOne({ user: req.user._id }).populate('lastPayment');
    if (!membership) {
      membership = await Membership.create({
        user: req.user._id,
        plan: req.user.membershipPlan || 'free',
        interestLimit: MEMBERSHIP_PLANS[req.user.membershipPlan || 'free'].interestLimit,
      });
    }
    const payments = await Payment.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json({ success: true, membership, payments });
  } catch (err) {
    next(err);
  }
};

const createOrder = async (req, res, next) => {
  try {
    const { plan } = req.body;
    const planConfig = MEMBERSHIP_PLANS[plan];
    if (!planConfig || plan === 'free') {
      return res.status(400).json({ success: false, message: 'Select a valid paid plan (gold or platinum).' });
    }

    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(503).json({
        success: false,
        message:
          'Razorpay test credentials are not configured on the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env.',
      });
    }

    const order = await rzp.orders.create({
      amount: planConfig.priceINR * 100, // paise
      currency: 'INR',
      receipt: `wv_${String(req.user._id).slice(-6)}_${Date.now()}`,
      notes: {
        userId: String(req.user._id),
        plan,
      },
    });

    const payment = await Payment.create({
      user: req.user._id,
      plan,
      amountINR: planConfig.priceINR,
      currency: 'INR',
      razorpayOrderId: order.id,
      status: 'created',
    });

    return res.status(201).json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
      paymentId: payment._id,
      plan: planConfig,
    });
  } catch (err) {
    next(err);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Incomplete Razorpay payment verification payload.',
      });
    }

    if (!process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET.includes('your_razorpay')) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay secret is not configured on the server.',
      });
    }

    const payment = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.user._id,
    });

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment order not found.' });
    }

    // Cryptographic HMAC-SHA256 signature verification
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      payment.status = 'failed';
      await payment.save();
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed. Order was not marked paid.',
      });
    }

    payment.razorpayPaymentId = razorpay_payment_id;
    payment.razorpaySignature = razorpay_signature;
    payment.status = 'paid';
    payment.verifiedAt = new Date();
    await payment.save();

    const planConfig = MEMBERSHIP_PLANS[payment.plan];
    const startDate = new Date();
    const endDate = new Date(Date.now() + planConfig.durationDays * 24 * 60 * 60 * 1000);

    const membership = await Membership.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          plan: payment.plan,
          status: 'active',
          startDate,
          endDate,
          interestLimit: planConfig.interestLimit,
          lastPayment: payment._id,
        },
      },
      { upsert: true, new: true }
    );

    await User.findByIdAndUpdate(req.user._id, { membershipPlan: payment.plan });

    await createNotification({
      recipient: req.user._id,
      type: 'membership_updated',
      title: `${planConfig.name} Membership Activated`,
      message: `Your ${planConfig.name} plan is now active until ${endDate.toLocaleDateString('en-IN')}.`,
      link: '/membership',
    });

    return res.json({
      success: true,
      message: `${planConfig.name} membership activated!`,
      membership,
      payment,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getPlans, getMyMembership, createOrder, verifyPayment };
