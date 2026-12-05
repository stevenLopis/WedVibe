const MatrimonyProfile = require('../models/MatrimonyProfile');
const User = require('../models/User');
const Match = require('../models/Match');
const SuccessStory = require('../models/SuccessStory');
const PlatformOption = require('../models/PlatformOption');
const ContactMessage = require('../models/ContactMessage');
const { DEFAULT_OPTIONS } = require('../utils/constants');

const getHomepageData = async (req, res, next) => {
  try {
    const activePublicUsers = await User.find({
      isActive: true,
      isSuspended: false,
      role: 'user',
    }).select('_id');
    const activeIds = activePublicUsers.map((u) => u._id);

    const [
      featuredBrides,
      featuredGrooms,
      recentMembers,
      totalProfiles,
      totalMatches,
      verifiedProfiles,
      stories,
      optionsDoc,
    ] = await Promise.all([
      MatrimonyProfile.find({
        user: { $in: activeIds },
        'basicInfo.gender': 'Female',
        'privacySettings.profileVisibility': 'all',
      })
        .populate('user', 'fullName membershipPlan isEmailVerified isDemoAccount')
        .sort({ isFeatured: -1, createdAt: -1 })
        .limit(4),
      MatrimonyProfile.find({
        user: { $in: activeIds },
        'basicInfo.gender': 'Male',
        'privacySettings.profileVisibility': 'all',
      })
        .populate('user', 'fullName membershipPlan isEmailVerified isDemoAccount')
        .sort({ isFeatured: -1, createdAt: -1 })
        .limit(4),
      MatrimonyProfile.find({
        user: { $in: activeIds },
        'privacySettings.profileVisibility': 'all',
      })
        .populate('user', 'fullName membershipPlan isEmailVerified isDemoAccount')
        .sort({ createdAt: -1 })
        .limit(6),
      MatrimonyProfile.countDocuments({ user: { $in: activeIds } }),
      Match.countDocuments({ status: 'active' }),
      MatrimonyProfile.countDocuments({ verificationStatus: 'verified' }),
      SuccessStory.find({ isPublished: true }).sort({ createdAt: -1 }).limit(6),
      PlatformOption.findOne({ key: 'default' }),
    ]);

    const options = optionsDoc || DEFAULT_OPTIONS;

    return res.json({
      success: true,
      featuredBrides,
      featuredGrooms,
      recentMembers,
      stories,
      options: {
        religions: options.religions,
        communities: options.communities,
        motherTongues: options.motherTongues,
        karnatakaCities: options.karnatakaCities,
      },
      stats: {
        totalProfiles,
        totalMatches,
        verifiedProfiles,
        citiesCovered: options.karnatakaCities?.length || 18,
      },
    });
  } catch (err) {
    next(err);
  }
};

const submitContactMessage = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'All contact fields are required.' });
    }
    const doc = await ContactMessage.create({ name, email, subject, message });
    return res.status(201).json({
      success: true,
      message: 'Thank you for reaching out. Our member care team will respond shortly.',
      contactId: doc._id,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getHomepageData, submitContactMessage };
