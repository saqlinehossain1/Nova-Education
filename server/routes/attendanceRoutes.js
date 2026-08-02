const express = require('express');
const router = express.Router();
const { markAttendance, getBatchAttendance, getMyAttendance, getAllAttendanceReports } = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('teacher', 'admin'), markAttendance);
router.get('/all', protect, authorize('admin'), getAllAttendanceReports);
router.get('/batch/:batchId', protect, getBatchAttendance);
router.get('/my-attendance', protect, authorize('student'), getMyAttendance);

module.exports = router;
