const express = require('express');
const router = express.Router();
const Queue = require('../models/Queue');

const today = () => new Date().toISOString().split('T')[0];

router.get('/:placeId', async (req, res) => {
  try {
    const queue = await Queue.findOne({ placeId: req.params.placeId, date: today() });
    res.json({ queue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
