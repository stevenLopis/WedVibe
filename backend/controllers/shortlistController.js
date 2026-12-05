const Shortlist = require('../models/Shortlist');
const MatrimonyProfile = require('../models/MatrimonyProfile');

const addToShortlist = async (req, res, next) => {
  try {
    const targetUserId = req.params.userId;
    if (String(targetUserId) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Cannot shortlist yourself.' });
    }

    const targetProfile = await MatrimonyProfile.findOne({ user: targetUserId });
    if (!targetProfile) {
      return res.status(404).json({ success: false, message: 'Target profile not found.' });
    }

    const existing = await Shortlist.findOne({
      user: req.user._id,
      targetUser: targetUserId,
    });
    if (existing) {
      return res.status(200).json({
        success: true,
        message: 'Profile is already in your shortlist.',
        shortlist: existing,
      });
    }

    const shortlist = await Shortlist.create({
      user: req.user._id,
      targetUser: targetUserId,
      targetProfile: targetProfile._id,
      note: req.body?.note || '',
    });

    return res.status(201).json({
      success: true,
      message: 'Added to your shortlist.',
      shortlist,
    });
  } catch (err) {
    next(err);
  }
};

const getShortlist = async (req, res, next) => {
  try {
    const items = await Shortlist.find({ user: req.user._id })
      .populate({
        path: 'targetProfile',
        populate: {
          path: 'user',
          select: 'fullName membershipPlan isOnline lastSeen isEmailVerified isDemoAccount',
        },
      })
      .sort({ createdAt: -1 });

    const validItems = items.filter((item) => item.targetProfile);
    return res.json({ success: true, shortlist: validItems });
  } catch (err) {
    next(err);
  }
};

const removeFromShortlist = async (req, res, next) => {
  try {
    const deleted = await Shortlist.findOneAndDelete({
      user: req.user._id,
      targetUser: req.params.userId,
    });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Profile was not in your shortlist.' });
    }
    return res.json({ success: true, message: 'Removed from shortlist.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { addToShortlist, getShortlist, removeFromShortlist };
