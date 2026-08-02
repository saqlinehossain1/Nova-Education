const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { 
  getStudents, 
  updateStudentMetrics, 
  updateStudentFollowup, 
  commentOnWritingSubmission 
} = require('../controllers/teacherController');

// All teacher routes require logging in as a teacher or admin
router.use(protect);
router.use(authorize('teacher', 'admin'));

router.get('/students', getStudents);
router.put('/students/:id/metrics', updateStudentMetrics);
router.put('/students/:id/followup', updateStudentFollowup);
router.put('/students/:id/writing', commentOnWritingSubmission);

module.exports = router;
