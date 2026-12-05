const mongoose = require('mongoose');

const shortlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MatrimonyProfile',
      required: true,
    },
    note: {
      type: String,
      default: '',
      maxlength: 250,
    },
  },
  { timestamps: true }
);

shortlistSchema.index({ user: 1, targetUser: 1 }, { unique: true });

module.exports = mongoose.model('Shortlist', shortlistSchema);
