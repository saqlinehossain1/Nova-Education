const express = require('express');
const router = express.Router();
const { getBatches, createBatch, updateBatch, deleteBatch, getBatchReport, startBatchClass, endBatchClass, getSessionLogs } = require('../controllers/batchController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getBatches)
  .post(protect, authorize('admin', 'coordinator'), createBatch);

router.get('/session-logs', protect, getSessionLogs);
router.get('/:id/report', protect, getBatchReport);
router.put('/:id/start-class', protect, authorize('admin', 'teacher', 'coordinator'), startBatchClass);
router.put('/:id/end-class', protect, authorize('admin', 'teacher', 'coordinator'), endBatchClass);

router.route('/:id')
  .put(protect, authorize('admin', 'teacher', 'coordinator'), updateBatch)
  .delete(protect, authorize('admin', 'coordinator'), deleteBatch);

module.exports = router;
