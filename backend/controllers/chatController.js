const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Match = require('../models/Match');
const Block = require('../models/Block');
const MatrimonyProfile = require('../models/MatrimonyProfile');
const { createNotification, getSocketIO } = require('../services/notificationService');
const { uploadImageBuffer } = require('../services/cloudinaryService');

const verifyConversationAccess = async (conversationId, userId) => {
  const conversation = await Conversation.findById(conversationId).populate('match');
  if (!conversation) {
    return { allowed: false, status: 404, message: 'Conversation not found.' };
  }

  const isParticipant = conversation.participants.some(
    (p) => String(p) === String(userId)
  );
  if (!isParticipant) {
    return {
      allowed: false,
      status: 403,
      message: 'Access denied. You are not a participant in this conversation.',
    };
  }

  // Must belong to an active mutual match
  const match =
    conversation.match && conversation.match.status
      ? conversation.match
      : await Match.findById(conversation.match);

  if (!match || match.status !== 'active') {
    return {
      allowed: false,
      status: 403,
      message: 'Chat is only permitted between active mutual matches.',
    };
  }

  const otherUserId = conversation.participants.find(
    (p) => String(p) !== String(userId)
  );

  const blocked = await Block.findOne({
    $or: [
      { blocker: userId, blocked: otherUserId },
      { blocker: otherUserId, blocked: userId },
    ],
  });

  if (blocked) {
    return {
      allowed: false,
      status: 403,
      message: 'Messaging is unavailable because one user has blocked the other.',
    };
  }

  return { allowed: true, conversation, otherUserId };
};

const getConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id,
    })
      .populate('participants', 'fullName avatarUrl isOnline lastSeen membershipPlan')
      .populate('match', 'status matchedAt')
      .sort({ lastMessageAt: -1 });

    const partnerIds = conversations
      .map((c) => c.participants.find((p) => String(p._id) !== String(req.user._id))?._id)
      .filter(Boolean);

    const profiles = await MatrimonyProfile.find({ user: { $in: partnerIds } }).select(
      'user primaryPhoto basicInfo.age locationInfo.city'
    );
    const profileMap = new Map(profiles.map((p) => [String(p.user), p]));

    const items = conversations
      .filter((c) => !c.match || c.match.status === 'active')
      .map((c) => {
        const partner = c.participants.find((p) => String(p._id) !== String(req.user._id));
        const partnerProfile = partner ? profileMap.get(String(partner._id)) : null;
        const unreadCount = c.unreadCounts?.get?.(String(req.user._id)) || 0;
        return {
          _id: c._id,
          matchId: c.match?._id,
          partner,
          partnerProfile,
          lastMessageText: c.lastMessageText,
          lastMessageAt: c.lastMessageAt,
          unreadCount,
        };
      });

    return res.json({ success: true, conversations: items });
  } catch (err) {
    next(err);
  }
};

const getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const access = await verifyConversationAccess(conversationId, req.user._id);
    if (!access.allowed) {
      return res.status(access.status).json({ success: false, message: access.message });
    }

    const messages = await Message.find({ conversation: conversationId })
      .sort({ createdAt: 1 })
      .limit(200);

    // Mark incoming messages as read
    await Message.updateMany(
      {
        conversation: conversationId,
        receiver: req.user._id,
        status: { $ne: 'read' },
      },
      { $set: { status: 'read', readAt: new Date() } }
    );

    access.conversation.unreadCounts.set(String(req.user._id), 0);
    await access.conversation.save();

    const io = getSocketIO();
    if (io) {
      io.to(`conversation:${conversationId}`).emit('messages:read', {
        conversationId,
        readerId: String(req.user._id),
      });
    }

    return res.json({
      success: true,
      messages,
      conversationId,
    });
  } catch (err) {
    next(err);
  }
};

const sendMessage = async (req, res, next) => {
  try {
    const { conversationId, text = '', attachmentUrl = '', attachmentType = 'none' } = req.body;
    if (!conversationId) {
      return res.status(400).json({ success: false, message: 'conversationId is required.' });
    }
    if (!text.trim() && !attachmentUrl) {
      return res.status(400).json({ success: false, message: 'Message cannot be empty.' });
    }

    const access = await verifyConversationAccess(conversationId, req.user._id);
    if (!access.allowed) {
      return res.status(access.status).json({ success: false, message: access.message });
    }

    const message = await Message.create({
      conversation: conversationId,
      sender: req.user._id,
      receiver: access.otherUserId,
      text: text.trim(),
      attachmentUrl,
      attachmentType: attachmentUrl ? 'image' : attachmentType,
      status: 'sent',
    });

    const preview = text.trim() || 'Sent an image';
    const currentUnread = access.conversation.unreadCounts.get(String(access.otherUserId)) || 0;
    access.conversation.lastMessage = message._id;
    access.conversation.lastMessageText = preview;
    access.conversation.lastMessageAt = message.createdAt;
    access.conversation.unreadCounts.set(String(access.otherUserId), currentUnread + 1);
    await access.conversation.save();

    const io = getSocketIO();
    if (io) {
      io.to(`conversation:${conversationId}`).emit('message:new', { message });
      io.to(`user:${String(access.otherUserId)}`).emit('conversation:updated', {
        conversationId,
        lastMessageText: preview,
        lastMessageAt: message.createdAt,
      });
    }

    await createNotification({
      recipient: access.otherUserId,
      actor: req.user._id,
      type: 'new_message',
      title: `New message from ${req.user.fullName}`,
      message: preview.slice(0, 80),
      link: `/messages?conversation=${conversationId}`,
      metadata: { conversationId, messageId: message._id },
    });

    return res.status(201).json({ success: true, message });
  } catch (err) {
    next(err);
  }
};

const markMessageRead = async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }
    if (String(message.receiver) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    message.status = 'read';
    message.readAt = new Date();
    await message.save();

    return res.json({ success: true, message });
  } catch (err) {
    next(err);
  }
};

const uploadChatImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided.' });
    }
    const result = await uploadImageBuffer(req.file.buffer, 'wedvibe/chat');
    return res.json({ success: true, url: result.url });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  verifyConversationAccess,
  getConversations,
  getMessages,
  sendMessage,
  markMessageRead,
  uploadChatImage,
};
