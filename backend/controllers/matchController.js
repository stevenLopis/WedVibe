const Match = require('../models/Match');
const MatrimonyProfile = require('../models/MatrimonyProfile');
const Interest = require('../models/Interest');
const Shortlist = require('../models/Shortlist');
const ProfileView = require('../models/ProfileView');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const Notification = require('../models/Notification');

const getMyMatches = async (req, res, next) => {
  try {
    const matches = await Match.find({
      users: req.user._id,
      status: 'active',
    })
      .populate('users', 'fullName membershipPlan isOnline lastSeen avatarUrl')
      .populate('conversation', 'lastMessageText lastMessageAt unreadCounts')
      .sort({ matchedAt: -1 });

    const partnerIds = matches
      .map((m) => m.users.find((u) => String(u._id) !== String(req.user._id))?._id)
      .filter(Boolean);

    const profiles = await MatrimonyProfile.find({ user: { $in: partnerIds } });
    const profileMap = new Map(profiles.map((p) => [String(p.user), p]));

    const formatted = matches.map((m) => {
      const partner = m.users.find((u) => String(u._id) !== String(req.user._id));
      const partnerProfile = partner ? profileMap.get(String(partner._id)) : null;
      return {
        _id: m._id,
        matchedAt: m.matchedAt,
        conversationId: m.conversation?._id || m.conversation,
        conversation: m.conversation,
        partner,
        partnerProfile,
      };
    });

    return res.json({ success: true, matches: formatted });
  } catch (err) {
    next(err);
  }
};

const getMatchById = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('users', 'fullName membershipPlan isOnline lastSeen avatarUrl')
      .populate('conversation');

    if (!match) {
      return res.status(404).json({ success: false, message: 'Match not found.' });
    }

    const isParticipant = match.users.some((u) => String(u._id) === String(req.user._id));
    if (!isParticipant) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const partner = match.users.find((u) => String(u._id) !== String(req.user._id));
    const partnerProfile = partner
      ? await MatrimonyProfile.findOne({ user: partner._id })
      : null;

    return res.json({
      success: true,
      match: {
        _id: match._id,
        status: match.status,
        matchedAt: match.matchedAt,
        conversation: match.conversation,
        partner,
        partnerProfile,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [
      myProfile,
      interestsReceivedCount,
      interestsSentCount,
      pendingReceivedCount,
      matchesCount,
      shortlistCount,
      unreadNotificationsCount,
      profileViewsCount,
      recentConversations,
    ] = await Promise.all([
      MatrimonyProfile.findOne({ user: userId }),
      Interest.countDocuments({ receiver: userId }),
      Interest.countDocuments({ sender: userId }),
      Interest.countDocuments({ receiver: userId, status: 'pending' }),
      Match.countDocuments({ users: userId, status: 'active' }),
      Shortlist.countDocuments({ user: userId }),
      Notification.countDocuments({ recipient: userId, isRead: false }),
      ProfileView.countDocuments({ viewedUser: userId }),
      Conversation.find({ participants: userId })
        .populate('participants', 'fullName avatarUrl isOnline lastSeen')
        .sort({ lastMessageAt: -1 })
        .limit(5),
    ]);

    const unreadMessagesCount = await Message.countDocuments({
      receiver: userId,
      status: { $ne: 'read' },
    });

    return res.json({
      success: true,
      stats: {
        profileCompletion: myProfile?.completionPercentage || 0,
        profileViews: myProfile?.viewsCount || profileViewsCount || 0,
        interestsReceived: interestsReceivedCount,
        pendingInterestsReceived: pendingReceivedCount,
        interestsSent: interestsSentCount,
        matchesCount,
        shortlistCount,
        unreadNotificationsCount,
        unreadMessagesCount,
      },
      recentConversations,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMyMatches, getMatchById, getDashboardSummary };
