const express = require('express');
const router = express.Router();
const { getCourses, getCourseById, createCourse, updateCourse, deleteCourse, submitTestResult } = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/submit-test', submitTestResult);

router.route('/')
  .get(getCourses)
  .post(protect, authorize('admin'), createCourse);

router.route('/:id')
  .get(getCourseById)
  .put(protect, authorize('admin', 'teacher'), updateCourse)
  .delete(protect, authorize('admin'), deleteCourse);

module.exports = router;
