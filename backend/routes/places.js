const express = require('express');
const router = express.Router();
const { getNearby, getById, create, update } = require('../controllers/placesController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getNearby);
router.get('/:id', getById);
router.post('/', protect, adminOnly, create);
router.put('/:id', protect, adminOnly, update);

module.exports = router;
