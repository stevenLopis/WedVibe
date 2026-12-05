const Interest = require('../models/Interest');
const Match = require('../models/Match');
const Conversation = require('../models/Conversation');
const MatrimonyProfile = require('../models/MatrimonyProfile');
const Block = require('../models/Block');
const Membership = require('../models/Membership');
const User = require('../models/User');
const { makePairKey } = require('../utils/helpers');
const { createNotification } = require('../services/notificationService');
const { MEMBERSHIP_PLANS } = require('../config/plans');

const sendInterest = async (req, res, next) => {
  try {
    const senderId = req.user._id;
    const receiverId = req.params.userId;

    if (String(senderId) === String(receiverId)) {
      return res
        .status(400)
        .json({ success: false, message: 'You cannot send an interest request to yourself.' });
    }

    const receiver = await User.findById(receiverId);
    if (!receiver || !receiver.isActive || receiver.isSuspended) {
      return res.status(404).json({ success: false, message: 'Recipient profile not found.' });
    }

    const blocked = await Block.findOne({
      $or: [
        { blocker: senderId, blocked: receiverId },
        { blocker: receiverId, blocked: senderId },
      ],
    });
    if (blocked) {
      return res
        .status(403)
        .json({ success: false, message: 'Cannot send interest to a blocked user.' });
    }

    // Check membership interest limit
    let membership = await Membership.findOne({ user: senderId });
    if (!membership) {
      membership = await Membership.create({
        user: senderId,
        plan: req.user.membershipPlan || 'free',
        interestLimit: MEMBERSHIP_PLANS[req.user.membershipPlan || 'free'].interestLimit,
      });
    }
    if (membership.interestsSentCount >= membership.interestLimit) {
      return res.status(403).json({
        success: false,
        message: `You have reached your ${membership.plan.toUpperCase()} plan limit of ${membership.interestLimit} interest requests. Upgrade your membership to send more.`,
      });
    }

    // Prevent duplicate pending or active requests
    const existing = await Interest.findOne({
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId },
      ],
    });

    if (existing) {
      if (existing.status === 'pending') {
        return res.status(409).json({
          success: false,
          message:
            String(existing.sender) === String(senderId)
              ? 'You have already sent an interest request to this member.'
              : 'This member has already sent you an interest request. Check Interests Received!',
        });
      }
      if (existing.status === 'accepted') {
        return res
          .status(409)
          .json({ success: false, message: 'You are already mutually matched with this member.' });
      }
      // Allow re-sending if previously rejected/withdrawn by updating the record when initiated by same sender
      if (existing.status === 'rejected' && String(existing.sender) === String(senderId)) {
        return res.status(409).json({
          success: false,
          message: 'Your previous interest request was declined.',
        });
      }
    }

    const interest = await Interest.create({
      sender: senderId,
      receiver: receiverId,
      status: 'pending',
      message: req.body?.message || '',
    });

    membership.interestsSentCount += 1;
    await membership.save();

    await createNotification({
      recipient: receiverId,
      actor: senderId,
      type: 'interest_received',
      title: 'New Interest Received',
      message: `${req.user.fullName} expressed interest in your profile.`,
      link: '/interests-received',
      metadata: { interestId: interest._id, senderId },
    });

    return res.status(201).json({
      success: true,
      message: 'Interest request sent successfully.',
      interest,
    });
  } catch (err) {
    next(err);
  }
};

const attachProfilesToInterests = async (interests, roleKey) => {
  const userIds = interests.map((i) => i[roleKey]?._id || i[roleKey]);
  const profiles = await MatrimonyProfile.find({ user: { $in: userIds } });
  const profileMap = new Map(profiles.map((p) => [String(p.user), p]));

  return interests.map((i) => {
    const obj = i.toObject();
    const targetId = String(obj[roleKey]?._id || obj[roleKey]);
    obj.targetProfile = profileMap.get(targetId) || null;
    return obj;
  });
};

const getReceivedInterests = async (req, res, next) => {
  try {
    const interests = await Interest.find({ receiver: req.user._id })
      .populate('sender', 'fullName membershipPlan isOnline lastSeen avatarUrl')
      .sort({ createdAt: -1 });

    const enriched = await attachProfilesToInterests(interests, 'sender');
    return res.json({ success: true, interests: enriched });
  } catch (err) {
    next(err);
  }
};

const getSentInterests = async (req, res, next) => {
  try {
    const interests = await Interest.find({ sender: req.user._id })
      .populate('receiver', 'fullName membershipPlan isOnline lastSeen avatarUrl')
      .sort({ createdAt: -1 });

    const enriched = await attachProfilesToInterests(interests, 'receiver');
    return res.json({ success: true, interests: enriched });
  } catch (err) {
    next(err);
  }
};

const acceptInterest = async (req, res, next) => {
  try {
    const interest = await Interest.findById(req.params.id);
    if (!interest) {
      return res.status(404).json({ success: false, message: 'Interest request not found.' });
    }

    if (String(interest.receiver) !== String(req.user._id)) {
      return res
        .status(403)
        .json({ success: false, message: 'Only the recipient can accept this interest.' });
    }

    if (interest.status === 'accepted') {
      const pairKey = makePairKey(interest.sender, interest.receiver);
      const existingMatch = await Match.findOne({ pairKey });
      return res.json({
        success: true,
        message: 'Interest already accepted.',
        interest,
        match: existingMatch,
      });
    }

    if (interest.status !== 'pending') {
      return res
        .status(400)
        .json({ success: false, message: `Cannot accept an interest that is ${interest.status}.` });
    }

    interest.status = 'accepted';
    interest.respondedAt = new Date();
    await interest.save();

    const pairKey = makePairKey(interest.sender, interest.receiver);
    let match = await Match.findOne({ pairKey });

    if (!match) {
      match = await Match.create({
        users: [interest.sender, interest.receiver],
        pairKey,
        interest: interest._id,
        status: 'active',
      });
    } else {
      match.status = 'active';
    }

    let conversation = await Conversation.findOne({ pairKey });
    if (!conversation) {
      conversation = await Conversation.create({
        participants: [interest.sender, interest.receiver],
        pairKey,
        match: match._id,
        unreadCounts: {
          [String(interest.sender)]: 0,
          [String(interest.receiver)]: 0,
        },
      });
    }

    match.conversation = conversation._id;
    await match.save();

    const senderUser = await User.findById(interest.sender).select('fullName');

    await Promise.all([
      createNotification({
        recipient: interest.sender,
        actor: req.user._id,
        type: 'interest_accepted',
        title: 'Interest Accepted!',
        message: `${req.user.fullName} accepted your interest request. You can now start chatting!`,
        link: `/messages?conversation=${conversation._id}`,
        metadata: { matchId: match._id, conversationId: conversation._id },
      }),
      createNotification({
        recipient: req.user._id,
        actor: interest.sender,
        type: 'new_match',
        title: 'New Mutual Match',
        message: `You matched with ${senderUser?.fullName || 'a member'}. Start a conversation!`,
        link: `/messages?conversation=${conversation._id}`,
        metadata: { matchId: match._id, conversationId: conversation._id },
      }),
    ]);

    return res.json({
      success: true,
      message: 'Interest accepted! Private chat is now unlocked.',
      interest,
      match,
      conversation,
    });
  } catch (err) {
    next(err);
  }
};

const rejectInterest = async (req, res, next) => {
  try {
    const interest = await Interest.findById(req.params.id);
    if (!interest) {
      return res.status(404).json({ success: false, message: 'Interest request not found.' });
    }

    if (String(interest.receiver) !== String(req.user._id)) {
      return res
        .status(403)
        .json({ success: false, message: 'Only the recipient can reject this interest.' });
    }

    if (interest.status !== 'pending') {
      return res
        .status(400)
        .json({ success: false, message: `Cannot reject an interest that is ${interest.status}.` });
    }

    interest.status = 'rejected';
    interest.respondedAt = new Date();
    await interest.save();

    await createNotification({
      recipient: interest.sender,
      actor: req.user._id,
      type: 'interest_rejected',
      title: 'Interest Update',
      message: `${req.user.fullName} declined your interest request.`,
      link: '/interests-sent',
      metadata: { interestId: interest._id },
    });

    return res.json({
      success: true,
      message: 'Interest request declined.',
      interest,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  sendInterest,
  getReceivedInterests,
  getSentInterests,
  acceptInterest,
  rejectInterest,
};
