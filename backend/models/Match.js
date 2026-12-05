const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema(
  {
    users: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
    ],
    pairKey: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    interest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interest',
      required: true,
    },
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
    },
    status: {
      type: String,
      enum: ['active', 'blocked', 'unmatched'],
      default: 'active',
      index: true,
    },
    matchedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

matchSchema.index({ users: 1 });

module.exports = mongoose.model('Match', matchSchema);
