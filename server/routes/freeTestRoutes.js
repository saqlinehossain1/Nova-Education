const express = require('express');
const router = express.Router();
const { getFreeTests, getFreeTestBySlug, saveFreeTest, deleteFreeTest } = require('../controllers/freeTestController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getFreeTests);
router.get('/:slug', getFreeTestBySlug);
router.put('/:kind', protect, authorize('admin', 'coordinator'), saveFreeTest);
router.delete('/:slug', protect, authorize('admin', 'coordinator'), deleteFreeTest);

module.exports = router;
