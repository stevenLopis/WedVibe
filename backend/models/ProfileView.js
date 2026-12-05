const mongoose = require('mongoose');

const profileViewSchema = new mongoose.Schema(
  {
    viewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    viewedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    viewedProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MatrimonyProfile',
      required: true,
    },
    viewedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

profileViewSchema.index({ viewer: 1, viewedUser: 1 });

module.exports = mongoose.model('ProfileView', profileViewSchema);
