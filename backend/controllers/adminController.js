const Queue = require('../models/Queue');
const Token = require('../models/Token');
const Place = require('../models/Place');

const today = () => new Date().toISOString().split('T')[0];

exports.getAdminPlaces = async (req, res) => {
  try {
    const places = await Place.find({ adminId: req.user._id });
    res.json({ places });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getQueueStatus = async (req, res) => {
  try {
    const { placeId } = req.params;
    const dateStr = req.query.date || today();

    const place = await Place.findById(placeId);
    if (!place) return res.status(404).json({ message: 'Place not found' });

    let queue = await Queue.findOne({ placeId, date: dateStr });
    if (!queue) {
      queue = await Queue.create({ placeId, date: dateStr });
    }

    const tokens = await Token.find({ placeId, date: dateStr })
      .populate('userId', 'name phone email')
      .sort({ tokenNumber: 1 });

    const stats = {
      total: tokens.length,
      waiting: tokens.filter((t) => t.status === 'waiting').length,
      called: tokens.filter((t) => t.status === 'called').length,
      serving: tokens.filter((t) => t.status === 'serving').length,
      completed: tokens.filter((t) => t.status === 'completed').length,
      cancelled: tokens.filter((t) => t.status === 'cancelled').length,
    };

    res.json({ queue, tokens, stats, place });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.callNextToken = async (req, res) => {
  try {
    const { placeId } = req.params;
    const dateStr = today();

    const queue = await Queue.findOne({ placeId, date: dateStr });
    if (!queue) return res.status(404).json({ message: 'No queue for today' });
    if (queue.status !== 'open') return res.status(400).json({ message: 'Queue is not open' });

    // Mark current "called" token as serving
    await Token.updateMany(
      { placeId, date: dateStr, status: 'called' },
      { status: 'serving' }
    );

    // Advance counter
    queue.currentToken += 1;
    await queue.save();

    // Find and call next token
    const nextToken = await Token.findOne({
      placeId, date: dateStr, tokenNumber: queue.currentToken, status: 'waiting',
    }).populate('userId', 'name phone');

    if (nextToken) {
      nextToken.status = 'called';
      nextToken.calledAt = new Date();
      await nextToken.save();
    }

    // Emit to all connected in this room
    const io = req.app.get('io');
    io.to(`place_${placeId}`).emit('queue_update', {
      placeId,
      currentToken: queue.currentToken,
      totalTokens: queue.totalTokens,
      status: queue.status,
      calledToken: nextToken?.tokenNumber,
      announcement: queue.announcement,
    });

    // Notify user whose turn is coming up (token currentToken + 2)
    const upcomingToken = await Token.findOne({
      placeId, date: dateStr,
      tokenNumber: queue.currentToken + 2,
      status: 'waiting',
    });
    if (upcomingToken) {
      io.to(`user_${upcomingToken.userId}`).emit('your_turn_soon', {
        tokenNumber: upcomingToken.tokenNumber,
        placeName: req.body.placeName,
        ahead: 2,
      });
    }

    res.json({ queue, calledToken: nextToken });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateTokenStatus = async (req, res) => {
  try {
    const { tokenId } = req.params;
    const { status, notes } = req.body;
    const token = await Token.findByIdAndUpdate(
      tokenId,
      { status, notes, ...(status === 'completed' ? { completedAt: new Date() } : {}) },
      { new: true }
    );
    if (!token) return res.status(404).json({ message: 'Token not found' });

    const io = req.app.get('io');
    io.to(`user_${token.userId}`).emit('token_status_update', { tokenId, status });

    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateQueueSettings = async (req, res) => {
  try {
    const { placeId } = req.params;
    const { status, announcement, counterLabel } = req.body;
    const dateStr = today();

    let queue = await Queue.findOne({ placeId, date: dateStr });
    if (!queue) queue = await Queue.create({ placeId, date: dateStr });

    if (status) queue.status = status;
    if (announcement !== undefined) queue.announcement = announcement;
    if (counterLabel) queue.counterLabel = counterLabel;
    queue.updatedAt = new Date();
    await queue.save();

    const io = req.app.get('io');
    io.to(`place_${placeId}`).emit('queue_update', {
      placeId,
      currentToken: queue.currentToken,
      totalTokens: queue.totalTokens,
      status: queue.status,
      announcement: queue.announcement,
    });

    res.json({ queue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.resetQueue = async (req, res) => {
  try {
    const { placeId } = req.params;
    const dateStr = today();

    await Token.updateMany({ placeId, date: dateStr, status: 'waiting' }, { status: 'cancelled' });
    await Queue.findOneAndUpdate(
      { placeId, date: dateStr },
      { currentToken: 0, totalTokens: 0, status: 'open' },
      { upsert: true }
    );

    const io = req.app.get('io');
    io.to(`place_${placeId}`).emit('queue_reset', { placeId });

    res.json({ message: 'Queue reset successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
