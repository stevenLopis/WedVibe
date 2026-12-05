const User = require('../models/User');
const MatrimonyProfile = require('../models/MatrimonyProfile');
const Interest = require('../models/Interest');
const Match = require('../models/Match');
const Message = require('../models/Message');
const Membership = require('../models/Membership');
const Report = require('../models/Report');
const SuccessStory = require('../models/SuccessStory');
const PlatformOption = require('../models/PlatformOption');
const { signToken } = require('../middleware/auth');
const { MEMBERSHIP_PLANS } = require('../config/plans');
const { DEFAULT_OPTIONS } = require('../utils/constants');

const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim(), role: 'admin' }).select(
      '+passwordHash'
    );
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
    }

    const token = signToken(user);
    return res.json({
      success: true,
      token,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    next(err);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      maleProfiles,
      femaleProfiles,
      activeUsers,
      pendingVerification,
      totalMatches,
      totalInterests,
      totalMessages,
      premiumMembers,
      openReports,
      recentUsers,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      MatrimonyProfile.countDocuments({ 'basicInfo.gender': 'Male' }),
      MatrimonyProfile.countDocuments({ 'basicInfo.gender': 'Female' }),
      User.countDocuments({ role: 'user', isActive: true, isSuspended: false }),
      MatrimonyProfile.countDocuments({ verificationStatus: 'pending' }),
      Match.countDocuments({ status: 'active' }),
      Interest.countDocuments(),
      Message.countDocuments(),
      User.countDocuments({ role: 'user', membershipPlan: { $in: ['gold', 'platinum'] } }),
      Report.countDocuments({ status: { $in: ['open', 'under_review'] } }),
      User.find({ role: 'user' }).sort({ createdAt: -1 }).limit(8),
    ]);

    return res.json({
      success: true,
      stats: {
        totalUsers,
        maleProfiles,
        femaleProfiles,
        activeUsers,
        pendingVerification,
        totalMatches,
        totalInterests,
        totalMessages,
        premiumMembers,
        openReports,
      },
      recentUsers: recentUsers.map((u) => u.toSafeJSON()),
    });
  } catch (err) {
    next(err);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { search = '', status = '', membership = '', page = 1, limit = 20 } = req.query;
    const query = { role: 'user' };

    if (search) {
      const rx = new RegExp(search.trim(), 'i');
      query.$or = [{ fullName: rx }, { email: rx }, { mobile: rx }];
    }
    if (status === 'suspended') query.isSuspended = true;
    if (status === 'active') query.isSuspended = false;
    if (membership) query.membershipPlan = membership;

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));
    const total = await User.countDocuments(query);

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const userIds = users.map((u) => u._id);
    const profiles = await MatrimonyProfile.find({ user: { $in: userIds } }).select(
      'user profileCode basicInfo.gender basicInfo.age locationInfo.city verificationStatus isFeatured isDemoProfile primaryPhoto'
    );
    const profileMap = new Map(profiles.map((p) => [String(p.user), p]));

    const items = users.map((u) => ({
      ...u.toSafeJSON(),
      profile: profileMap.get(String(u._id)) || null,
    }));

    return res.json({
      success: true,
      users: items,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { isSuspended, suspensionReason, isActive, membershipPlan, fullName } = req.body;
    const user = await User.findById(req.params.id);
    if (!user || user.role === 'admin') {
      return res.status(404).json({ success: false, message: 'Member account not found.' });
    }

    if (typeof isSuspended === 'boolean') user.isSuspended = isSuspended;
    if (typeof suspensionReason === 'string') user.suspensionReason = suspensionReason;
    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (fullName) user.fullName = fullName;
    if (membershipPlan && MEMBERSHIP_PLANS[membershipPlan]) {
      user.membershipPlan = membershipPlan;
      await Membership.findOneAndUpdate(
        { user: user._id },
        {
          $set: {
            plan: membershipPlan,
            status: 'active',
            interestLimit: MEMBERSHIP_PLANS[membershipPlan].interestLimit,
          },
        },
        { upsert: true }
      );
    }

    await user.save();
    return res.json({ success: true, message: 'User updated successfully.', user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role === 'admin') {
      return res.status(404).json({ success: false, message: 'Member account not found.' });
    }

    await Promise.all([
      MatrimonyProfile.deleteOne({ user: user._id }),
      Interest.deleteMany({ $or: [{ sender: user._id }, { receiver: user._id }] }),
      Membership.deleteOne({ user: user._id }),
      User.deleteOne({ _id: user._id }),
    ]);

    return res.json({ success: true, message: 'User and profile permanently deleted.' });
  } catch (err) {
    next(err);
  }
};

const verifyProfile = async (req, res, next) => {
  try {
    const { verificationStatus, isFeatured } = req.body;
    const profile = await MatrimonyProfile.findOne({
      $or: [{ _id: req.params.id }, { user: req.params.id }],
    });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found.' });
    }

    if (verificationStatus) profile.verificationStatus = verificationStatus;
    if (typeof isFeatured === 'boolean') profile.isFeatured = isFeatured;
    await profile.save();

    return res.json({ success: true, message: 'Profile status updated.', profile });
  } catch (err) {
    next(err);
  }
};

const getReports = async (req, res, next) => {
  try {
    const reports = await Report.find()
      .populate('reporter', 'fullName email')
      .populate('reportedUser', 'fullName email isSuspended')
      .populate('messageId', 'text attachmentUrl createdAt')
      .sort({ createdAt: -1 });

    return res.json({ success: true, reports });
  } catch (err) {
    next(err);
  }
};

const updateReport = async (req, res, next) => {
  try {
    const { status, adminNotes, suspendReportedUser } = req.body;
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    if (status) report.status = status;
    if (typeof adminNotes === 'string') report.adminNotes = adminNotes;
    report.reviewedBy = req.user._id;
    report.reviewedAt = new Date();
    await report.save();

    if (suspendReportedUser) {
      await User.findByIdAndUpdate(report.reportedUser, {
        isSuspended: true,
        suspensionReason: adminNotes || `Suspended due to report: ${report.reason}`,
      });
    }

    return res.json({ success: true, message: 'Report updated.', report });
  } catch (err) {
    next(err);
  }
};

const getStories = async (req, res, next) => {
  try {
    const stories = await SuccessStory.find().sort({ createdAt: -1 });
    return res.json({ success: true, stories });
  } catch (err) {
    next(err);
  }
};

const createStory = async (req, res, next) => {
  try {
    const story = await SuccessStory.create(req.body);
    return res.status(201).json({ success: true, story });
  } catch (err) {
    next(err);
  }
};

const deleteStory = async (req, res, next) => {
  try {
    await SuccessStory.findByIdAndDelete(req.params.id);
    return res.json({ success: true, message: 'Story deleted.' });
  } catch (err) {
    next(err);
  }
};

const getPlatformOptions = async (req, res, next) => {
  try {
    let options = await PlatformOption.findOne({ key: 'default' });
    if (!options) {
      options = await PlatformOption.create({ key: 'default', ...DEFAULT_OPTIONS });
    }
    return res.json({ success: true, options });
  } catch (err) {
    next(err);
  }
};

const updatePlatformOptions = async (req, res, next) => {
  try {
    const options = await PlatformOption.findOneAndUpdate(
      { key: 'default' },
      { $set: req.body },
      { upsert: true, new: true }
    );
    return res.json({ success: true, message: 'Platform options updated.', options });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  adminLogin,
  getDashboardStats,
  getAllUsers,
  updateUser,
  deleteUser,
  verifyProfile,
  getReports,
  updateReport,
  getStories,
  createStory,
  deleteStory,
  getPlatformOptions,
  updatePlatformOptions,
};
