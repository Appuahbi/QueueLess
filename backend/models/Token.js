const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  placeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Place', required: true },
  queueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Queue', required: true },
  tokenNumber: { type: Number, required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  status: {
    type: String,
    enum: ['waiting', 'called', 'serving', 'completed', 'cancelled', 'noshow'],
    default: 'waiting',
  },
  qrCode: { type: String }, // base64 QR image
  checkedIn: { type: Boolean, default: false },
  checkedInAt: Date,
  calledAt: Date,
  completedAt: Date,
  estimatedWaitTime: { type: Number, default: 0 }, // minutes
  notes: String,
  createdAt: { type: Date, default: Date.now },
});

tokenSchema.index({ placeId: 1, date: 1, tokenNumber: 1 });

module.exports = mongoose.model('Token', tokenSchema);
