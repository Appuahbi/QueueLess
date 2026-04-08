const QRCode = require('qrcode');
const Token = require('../models/Token');
const Queue = require('../models/Queue');
const Place = require('../models/Place');

const today = () => new Date().toISOString().split('T')[0];

exports.bookToken = async (req, res) => {
  try {
    const { placeId } = req.body;
    const dateStr = today();

    const place = await Place.findById(placeId);
    if (!place) return res.status(404).json({ message: 'Place not found' });

    // Get or create today's queue
    let queue = await Queue.findOne({ placeId, date: dateStr });
    if (!queue) {
      queue = await Queue.create({ placeId, date: dateStr, currentToken: 0, totalTokens: 0 });
    }

    if (queue.status === 'closed') {
      return res.status(400).json({ message: 'Queue is closed for today' });
    }

    // Check if user already has a token for this place today
    const existing = await Token.findOne({
      userId: req.user._id, placeId, date: dateStr,
      status: { $in: ['waiting', 'called', 'serving'] },
    });
    if (existing) {
      return res.status(400).json({ message: 'You already have an active token here', token: existing });
    }

    // Assign next token number
    queue.totalTokens += 1;
    await queue.save();

    const tokenNumber = queue.totalTokens;
    const waitingAhead = tokenNumber - queue.currentToken - 1;
    const estimatedWaitTime = Math.max(0, waitingAhead) * (place.avgServiceTime || 5);

    // Generate QR code
    const qrData = JSON.stringify({ tokenId: 'pending', placeId, tokenNumber, date: dateStr });
    const qrCode = await QRCode.toDataURL(qrData);

    const token = await Token.create({
      userId: req.user._id,
      placeId,
      queueId: queue._id,
      tokenNumber,
      date: dateStr,
      qrCode,
      estimatedWaitTime,
    });

    // Update QR with actual token ID
    const updatedQR = await QRCode.toDataURL(JSON.stringify({ tokenId: token._id, placeId, tokenNumber, date: dateStr }));
    token.qrCode = updatedQR;
    await token.save();

    // Emit socket event
    const io = req.app.get('io');
    io.to(`place_${placeId}`).emit('queue_update', {
      placeId,
      currentToken: queue.currentToken,
      totalTokens: queue.totalTokens,
      status: queue.status,
    });

    res.status(201).json({ token, queue, place });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyTokens = async (req, res) => {
  try {
    const tokens = await Token.find({ userId: req.user._id })
      .populate('placeId', 'name type address')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ tokens });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getTokenById = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id)
      .populate('placeId')
      .populate('queueId');
    if (!token) return res.status(404).json({ message: 'Token not found' });
    if (token.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Compute live wait
    const queue = await Queue.findById(token.queueId);
    const waitingAhead = Math.max(0, token.tokenNumber - (queue?.currentToken || 0) - 1);
    const estimatedWait = waitingAhead * (token.placeId.avgServiceTime || 5);

    res.json({ token, estimatedWait, waitingAhead, queue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.cancelToken = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id);
    if (!token) return res.status(404).json({ message: 'Token not found' });
    if (token.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your token' });
    }
    if (['completed', 'cancelled'].includes(token.status)) {
      return res.status(400).json({ message: 'Token already finalized' });
    }
    token.status = 'cancelled';
    await token.save();
    res.json({ message: 'Token cancelled', token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.checkIn = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id);
    if (!token) return res.status(404).json({ message: 'Token not found' });
    if (token.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your token' });
    }
    token.checkedIn = true;
    token.checkedInAt = new Date();
    await token.save();
    res.json({ message: 'Checked in successfully', token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
