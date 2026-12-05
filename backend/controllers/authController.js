const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const MatrimonyProfile = require('../models/MatrimonyProfile');
const Membership = require('../models/Membership');
const Interest = require('../models/Interest');
const Shortlist = require('../models/Shortlist');
const Notification = require('../models/Notification');
const Block = require('../models/Block');
const { signToken } = require('../middleware/auth');
const { sendEmail } = require('../config/mailer');
const { hashToken } = require('../utils/helpers');
const { MEMBERSHIP_PLANS } = require('../config/plans');

const sendAuthResponse = async (res, user, statusCode = 200, extra = {}) => {
  const token = signToken(user);
  const profile = await MatrimonyProfile.findOne({ user: user._id }).select(
    'completionPercentage primaryPhoto basicInfo.gender locationInfo.city verificationStatus'
  );
  const membership = await Membership.findOne({ user: user._id });

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };

  res.cookie('wedvibe_token', token, cookieOptions);

  return res.status(statusCode).json({
    success: true,
    token,
    user: user.toSafeJSON(),
    profile,
    membership,
    ...extra,
  });
};

const register = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      mobile,
      password,
      confirmPassword,
      gender,
      dateOfBirth,
      religion,
      community,
      accountType,
    } = req.body;

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res
        .status(409)
        .json({ success: false, message: 'An account with this email already exists.' });
    }

    // Age check (must be >= 18 when dateOfBirth is supplied)
    if (dateOfBirth) {
      const dob = new Date(dateOfBirth);
      if (Number.isNaN(dob.getTime())) {
        return res.status(400).json({ success: false, message: 'Please provide a valid date of birth.' });
      }
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const m = today.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
      if (age < 18) {
        return res
          .status(400)
          .json({ success: false, message: 'You must be at least 18 years old to register.' });
      }
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const rawVerifyToken = crypto.randomBytes(32).toString('hex');

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      mobile: mobile?.trim() || '',
      passwordHash,
      authProvider: 'local',
      gender: gender || '',
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      religion: religion?.trim() || '',
      community: community?.trim() || '',
      accountType: accountType || 'Self',
      emailVerificationToken: hashToken(rawVerifyToken),
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    await Membership.create({
      user: user._id,
      plan: 'free',
      interestLimit: MEMBERSHIP_PLANS.free.interestLimit,
    });

    const verifyUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?token=${rawVerifyToken}`;
    await sendEmail({
      to: user.email,
      subject: 'Welcome to WedVibe – Verify Your Email',
      html: `
        <div style="font-family: Georgia, serif; color: #231F20; max-width: 560px; margin: auto; padding: 24px; border: 1px solid #F3D7E0; border-radius: 12px;">
          <h2 style="color: #7B1E3A;">Welcome to WedVibe, ${user.fullName}</h2>
          <p>Thank you for joining WedVibe. Please verify your email address to strengthen your profile trust score.</p>
          <p style="margin: 24px 0;">
            <a href="${verifyUrl}" style="background: #7B1E3A; color: #fff; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block;">Verify Email Address</a>
          </p>
          <p style="font-size: 12px; color: #6B6266;">If you did not create this account, you can safely ignore this message.</p>
        </div>
      `,
      text: `Welcome to WedVibe! Verify your email: ${verifyUrl}`,
    });

    return sendAuthResponse(res, user, 201, {
      message: 'Account created successfully.',
      redirectTo: '/profile-setup',
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (user.isSuspended || !user.isActive) {
      return res.status(403).json({
        success: false,
        message: user.suspensionReason
          ? `Account suspended: ${user.suspensionReason}`
          : 'Your account has been suspended.',
      });
    }

    user.lastSeen = new Date();
    await user.save();

    return sendAuthResponse(res, user, 200, {
      message: 'Logged in successfully.',
      redirectTo: '/dashboard',
    });
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, {
        isOnline: false,
        lastSeen: new Date(),
      });
    }
    res.clearCookie('wedvibe_token');
    return res.json({ success: true, message: 'Logged out successfully.' });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    const profile = await MatrimonyProfile.findOne({ user: req.user._id });
    const membership = await Membership.findOne({ user: req.user._id });
    const unreadNotifications = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false,
    });

    return res.json({
      success: true,
      user: req.user.toSafeJSON(),
      profile,
      membership,
      unreadNotifications,
    });
  } catch (err) {
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.json({
        success: true,
        message: 'If an account with that email exists, a password reset link has been sent.',
      });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = hashToken(rawToken);
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/forgot-password?token=${rawToken}`;
    await sendEmail({
      to: user.email,
      subject: 'WedVibe Password Reset Request',
      html: `
        <div style="font-family: Georgia, serif; color: #231F20; max-width: 560px; margin: auto; padding: 24px;">
          <h2 style="color: #7B1E3A;">Reset Your WedVibe Password</h2>
          <p>Click the button below to choose a new password. This link expires in 1 hour.</p>
          <p style="margin: 24px 0;">
            <a href="${resetUrl}" style="background: #7B1E3A; color: #fff; padding: 12px 24px; border-radius: 8px; text-decoration: none;">Reset Password</a>
          </p>
        </div>
      `,
      text: `Reset your WedVibe password: ${resetUrl}`,
    });

    return res.json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, password, confirmPassword } = req.body;
    if (!token) {
      return res.status(400).json({ success: false, message: 'Reset token is required.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    const hashed = hashToken(token);
    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+resetPasswordToken +resetPasswordExpires +passwordHash');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token.',
      });
    }

    user.passwordHash = await bcrypt.hash(password, 12);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.json({
      success: true,
      message: 'Your password has been reset. You may now log in.',
    });
  } catch (err) {
    next(err);
  }
};

const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ success: false, message: 'Verification token is required.' });
    }

    const user = await User.findOne({
      emailVerificationToken: hashToken(token),
      emailVerificationExpires: { $gt: new Date() },
    }).select('+emailVerificationToken +emailVerificationExpires');

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification link.' });
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return res.json({ success: true, message: 'Email verified successfully.' });
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'New passwords do not match.' });
    }

    const user = await User.findById(req.user._id).select('+passwordHash');
    if (user.passwordHash) {
      const ok = await user.comparePassword(currentPassword || '');
      if (!ok) {
        return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
      }
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    return res.json({ success: true, message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
};

const deleteAccount = async (req, res, next) => {
  try {
    const userId = req.user._id;
    await Promise.all([
      MatrimonyProfile.deleteOne({ user: userId }),
      Interest.deleteMany({ $or: [{ sender: userId }, { receiver: userId }] }),
      Shortlist.deleteMany({ $or: [{ user: userId }, { targetUser: userId }] }),
      Notification.deleteMany({ $or: [{ recipient: userId }, { actor: userId }] }),
      Block.deleteMany({ $or: [{ blocker: userId }, { blocked: userId }] }),
      Membership.deleteOne({ user: userId }),
      User.deleteOne({ _id: userId }),
    ]);

    res.clearCookie('wedvibe_token');
    return res.json({ success: true, message: 'Your account and profile have been permanently deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  verifyEmail,
  changePassword,
  deleteAccount,
};
