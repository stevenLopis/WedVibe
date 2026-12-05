const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const User = require('../models/User');
const Message = require('../models/Message');
const { getJwtSecret } = require('../middleware/auth');
const { verifyConversationAccess } = require('../controllers/chatController');
const { createNotification, setSocketIO } = require('../services/notificationService');

const onlineSockets = new Map(); // userId -> Set(socketId)

const initSocketIO = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (
          origin === process.env.FRONTEND_URL ||
          /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
        ) {
          return callback(null, true);
        }
        return callback(new Error('Socket CORS blocked'));
      },
      credentials: true,
    },
  });

  setSocketIO(io);

  // Authenticate every socket connection via JWT
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace('Bearer ', '');
      if (!token) {
        return next(new Error('Authentication required for chat connection.'));
      }
      const decoded = jwt.verify(token, getJwtSecret());
      const user = await User.findById(decoded.id);
      if (!user || !user.isActive || user.isSuspended) {
        return next(new Error('User unauthorized or suspended.'));
      }
      socket.user = user;
      next();
    } catch {
      next(new Error('Invalid or expired socket token.'));
    }
  });

  io.on('connection', (socket) => {
    const userId = String(socket.user._id);
    socket.join(`user:${userId}`);

    if (!onlineSockets.has(userId)) onlineSockets.set(userId, new Set());
    onlineSockets.get(userId).add(socket.id);

    socket.on('conversation:join', async ({ conversationId }, ack) => {
      try {
        const access = await verifyConversationAccess(conversationId, userId);
        if (!access.allowed) {
          if (ack) ack({ ok: false, message: access.message });
          return socket.emit('chat:error', { message: access.message });
        }
        socket.join(`conversation:${conversationId}`);
        if (ack) ack({ ok: true });
      } catch {
        if (ack) ack({ ok: false, message: 'Failed to join conversation.' });
      }
    });

    socket.on('conversation:leave', ({ conversationId }) => {
      if (conversationId) socket.leave(`conversation:${conversationId}`);
    });

    socket.on('typing:start', async ({ conversationId }) => {
      if (!conversationId) return;
      const access = await verifyConversationAccess(conversationId, userId);
      if (!access.allowed) return;
      socket.to(`conversation:${conversationId}`).emit('typing:start', {
        conversationId,
        userId,
        fullName: socket.user.fullName,
      });
    });

    socket.on('typing:stop', async ({ conversationId }) => {
      if (!conversationId) return;
      socket.to(`conversation:${conversationId}`).emit('typing:stop', {
        conversationId,
        userId,
      });
    });

    socket.on('message:send', async ({ conversationId, text = '', attachmentUrl = '' }, ack) => {
      try {
        if (!conversationId || (!text.trim() && !attachmentUrl)) {
          if (ack) ack({ ok: false, message: 'Message content is required.' });
          return;
        }

        const access = await verifyConversationAccess(conversationId, userId);
        if (!access.allowed) {
          if (ack) ack({ ok: false, message: access.message });
          return socket.emit('chat:error', { message: access.message });
        }

        const recipientOnline = onlineSockets.has(String(access.otherUserId));

        const message = await Message.create({
          conversation: conversationId,
          sender: userId,
          receiver: access.otherUserId,
          text: text.trim(),
          attachmentUrl,
          attachmentType: attachmentUrl ? 'image' : 'none',
          status: recipientOnline ? 'delivered' : 'sent',
        });

        const preview = text.trim() || 'Sent an image';
        const currentUnread = access.conversation.unreadCounts.get(String(access.otherUserId)) || 0;
        access.conversation.lastMessage = message._id;
        access.conversation.lastMessageText = preview;
        access.conversation.lastMessageAt = message.createdAt;
        access.conversation.unreadCounts.set(String(access.otherUserId), currentUnread + 1);
        await access.conversation.save();

        io.to(`conversation:${conversationId}`).emit('message:new', { message });
        io.to(`user:${String(access.otherUserId)}`).emit('conversation:updated', {
          conversationId,
          lastMessageText: preview,
          lastMessageAt: message.createdAt,
          message,
        });

        await createNotification({
          recipient: access.otherUserId,
          actor: userId,
          type: 'new_message',
          title: `New message from ${socket.user.fullName}`,
          message: preview.slice(0, 80),
          link: `/messages?conversation=${conversationId}`,
          metadata: { conversationId, messageId: message._id },
        });

        if (ack) ack({ ok: true, message });
      } catch (err) {
        if (ack) ack({ ok: false, message: err.message || 'Failed to send message.' });
      }
    });

    socket.on('messages:markRead', async ({ conversationId }) => {
      if (!conversationId) return;
      const access = await verifyConversationAccess(conversationId, userId);
      if (!access.allowed) return;

      await Message.updateMany(
        { conversation: conversationId, receiver: userId, status: { $ne: 'read' } },
        { $set: { status: 'read', readAt: new Date() } }
      );
      access.conversation.unreadCounts.set(userId, 0);
      await access.conversation.save();

      io.to(`conversation:${conversationId}`).emit('messages:read', {
        conversationId,
        readerId: userId,
      });
    });

    socket.on('disconnect', async () => {
      const userSockets = onlineSockets.get(userId);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          onlineSockets.delete(userId);
          const now = new Date();
          await User.findByIdAndUpdate(userId, { isOnline: false, lastSeen: now });
          io.emit('user:presence', { userId, isOnline: false, lastSeen: now });
        }
      }
    });

    User.findByIdAndUpdate(userId, { isOnline: true, lastSeen: new Date() })
      .then(() => {
        io.emit('user:presence', { userId, isOnline: true, lastSeen: new Date() });
      })
      .catch(() => {});
  });

  return io;
};

module.exports = { initSocketIO };
