const express = require('express');
const router = express.Router();
const {
  getAdminPlaces,
  getQueueStatus,
  callNextToken,
  updateTokenStatus,
  updateQueueSettings,
  resetQueue,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/places', getAdminPlaces);
router.get('/queue/:placeId', getQueueStatus);
router.post('/queue/:placeId/next', callNextToken);
router.put('/queue/:placeId/settings', updateQueueSettings);
router.post('/queue/:placeId/reset', resetQueue);
router.put('/token/:tokenId', updateTokenStatus);

module.exports = router;
