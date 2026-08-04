const express = require('express');
const router = express.Router();
const { getCourses, getCourseById, createCourse, updateCourse, deleteCourse, submitTestResult } = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/submit-test', submitTestResult);

router.route('/')
  .get(getCourses)
  .post(protect, authorize('admin', 'coordinator'), createCourse);

router.route('/:id')
  .get(getCourseById)
  .put(protect, authorize('admin', 'teacher', 'coordinator'), updateCourse)
  .delete(protect, authorize('admin', 'coordinator'), deleteCourse);

module.exports = router;
