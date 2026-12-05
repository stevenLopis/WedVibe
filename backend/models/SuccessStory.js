const mongoose = require('mongoose');

const successStorySchema = new mongoose.Schema(
  {
    coupleNames: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    marriedDate: { type: String, default: '' },
    quote: { type: String, required: true, maxlength: 600 },
    imageUrl: { type: String, required: true },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SuccessStory', successStorySchema);
