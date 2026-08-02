const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { submitWritingTask, toggleStudyPlannerTask } = require('../controllers/studentController');

// All student routes require logging in as a student
router.use(protect);
router.use(authorize('student'));

router.post('/writing', submitWritingTask);
router.put('/study-planner/:taskId', toggleStudyPlannerTask);

module.exports = router;
