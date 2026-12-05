const mongoose = require('mongoose');

const platformOptionSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    religions: [{ type: String }],
    communities: [{ type: String }],
    motherTongues: [{ type: String }],
    karnatakaCities: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('PlatformOption', platformOptionSchema);
