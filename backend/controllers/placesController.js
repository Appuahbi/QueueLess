const Place = require('../models/Place');
const Queue = require('../models/Queue');

const today = () => new Date().toISOString().split('T')[0];

exports.getNearby = async (req, res) => {
  try {
    const { lat, lng, radius = 10000, type } = req.query;

    let query = { isActive: true };
    if (type) query.type = type;

    let places;
    if (lat && lng) {
      places = await Place.find({
        ...query,
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
            $maxDistance: parseInt(radius),
          },
        },
      }).limit(20);
    } else {
      places = await Place.find(query).limit(20);
    }

    // Attach live queue data
    const placeIds = places.map((p) => p._id);
    const queues = await Queue.find({ placeId: { $in: placeIds }, date: today() });
    const queueMap = {};
    queues.forEach((q) => { queueMap[q.placeId.toString()] = q; });

    const results = places.map((p) => {
      const q = queueMap[p._id.toString()];
      return {
        ...p.toObject(),
        queue: q
          ? {
              currentToken: q.currentToken,
              totalTokens: q.totalTokens,
              status: q.status,
              waitingCount: q.totalTokens - q.currentToken,
              estimatedWait: (q.totalTokens - q.currentToken) * (p.avgServiceTime || 5),
            }
          : null,
      };
    });

    res.json({ places: results });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: 'Place not found' });

    const queue = await Queue.findOne({ placeId: place._id, date: today() });
    res.json({ place, queue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, type, address, lat, lng, phone, openHours, avgServiceTime } = req.body;
    const place = await Place.create({
      name, type, address, phone, openHours, avgServiceTime,
      location: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
      adminId: req.user._id,
    });
    res.status(201).json({ place });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const place = await Place.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ place });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
