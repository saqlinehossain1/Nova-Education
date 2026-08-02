const express = require('express');
const router = express.Router();
const { getMyPayouts, getAllPayouts, createOrUpdatePayout, markPayoutPaid } = require('../controllers/payoutController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/my-payouts', protect, authorize('teacher'), getMyPayouts);
router.get('/admin', protect, authorize('admin'), getAllPayouts);
router.post('/', protect, authorize('admin'), createOrUpdatePayout);
router.put('/:id/pay', protect, authorize('admin'), markPayoutPaid);

module.exports = router;
