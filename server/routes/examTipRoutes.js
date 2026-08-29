const express = require('express');
const router = express.Router();
const {
  getExamTips,
  createExamTip,
  updateExamTip,
  deleteExamTip
} = require('../controllers/examTipController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public route to view tips, protected for admin & coordinator to create
router.route('/')
  .get(getExamTips)
  .post(protect, authorize('admin', 'coordinator'), createExamTip);

// Protected routes to update and delete tips
router.route('/:id')
  .put(protect, authorize('admin', 'coordinator'), updateExamTip)
  .delete(protect, authorize('admin', 'coordinator'), deleteExamTip);

module.exports = router;
