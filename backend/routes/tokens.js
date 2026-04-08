const express = require('express');
const router = express.Router();
const { bookToken, getMyTokens, getTokenById, cancelToken, checkIn } = require('../controllers/tokenController');
const { protect } = require('../middleware/auth');

router.post('/book', protect, bookToken);
router.get('/my', protect, getMyTokens);
router.get('/:id', protect, getTokenById);
router.delete('/:id', protect, cancelToken);
router.post('/:id/checkin', protect, checkIn);

module.exports = router;
