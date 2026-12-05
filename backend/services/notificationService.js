const Notification = require('../models/Notification');

let ioInstance = null;

const setSocketIO = (io) => {
  ioInstance = io;
};

const getSocketIO = () => ioInstance;

const createNotification = async ({
  recipient,
  actor = null,
  type,
  title,
  message,
  link = '/notifications',
  metadata = {},
}) => {
  const notification = await Notification.create({
    recipient,
    actor,
    type,
    title,
    message,
    link,
    metadata,
  });

  if (ioInstance) {
    ioInstance.to(`user:${String(recipient)}`).emit('notification:new', {
      notification,
    });
  }

  return notification;
};

module.exports = { setSocketIO, getSocketIO, createNotification };
