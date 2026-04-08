const mongoose = require('mongoose');

const queueSchema = new mongoose.Schema({
  placeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Place', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  currentToken: { type: Number, default: 0 },
  totalTokens: { type: Number, default: 0 },
  status: { type: String, enum: ['open', 'paused', 'closed'], default: 'open' },
  counterLabel: { type: String, default: 'Counter 1' },
  announcement: { type: String, default: '' },
  updatedAt: { type: Date, default: Date.now },
});

queueSchema.index({ placeId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Queue', queueSchema);
