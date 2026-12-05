const Block = require('../models/Block');
const Report = require('../models/Report');
const Match = require('../models/Match');
const User = require('../models/User');
const { makePairKey } = require('../utils/helpers');

const blockUser = async (req, res, next) => {
  try {
    const targetUserId = req.params.userId;
    if (String(targetUserId) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'You cannot block yourself.' });
    }

    const target = await User.findById(targetUserId);
    if (!target) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await Block.findOneAndUpdate(
      { blocker: req.user._id, blocked: targetUserId },
      { $set: { reason: req.body?.reason || '' } },
      { upsert: true, new: true }
    );

    const pairKey = makePairKey(req.user._id, targetUserId);
    await Match.findOneAndUpdate({ pairKey }, { $set: { status: 'blocked' } });

    return res.json({ success: true, message: 'User has been blocked.' });
  } catch (err) {
    next(err);
  }
};

const unblockUser = async (req, res, next) => {
  try {
    await Block.findOneAndDelete({
      blocker: req.user._id,
      blocked: req.params.userId,
    });
    return res.json({ success: true, message: 'User unblocked.' });
  } catch (err) {
    next(err);
  }
};

const getBlockedUsers = async (req, res, next) => {
  try {
    const blocks = await Block.find({ blocker: req.user._id })
      .populate('blocked', 'fullName avatarUrl')
      .sort({ createdAt: -1 });
    return res.json({ success: true, blockedUsers: blocks });
  } catch (err) {
    next(err);
  }
};

const createReport = async (req, res, next) => {
  try {
    const { reportedUserId, targetType = 'profile', messageId, conversationId, reason, details } = req.body;
    if (!reportedUserId || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Reported user and reason are required.',
      });
    }

    if (String(reportedUserId) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'You cannot report yourself.' });
    }

    const report = await Report.create({
      reporter: req.user._id,
      reportedUser: reportedUserId,
      targetType,
      messageId: messageId || undefined,
      conversationId: conversationId || undefined,
      reason,
      details: details || '',
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you. Your safety report has been submitted for admin review.',
      report,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { blockUser, unblockUser, getBlockedUsers, createReport };
