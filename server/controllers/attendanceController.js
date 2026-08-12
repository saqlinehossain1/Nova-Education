const Attendance = require('../models/Attendance');

// @desc    Mark or Update attendance for a batch (Teacher / Admin)
// @route   POST /api/attendance
// @access  Private/Teacher/Admin
const markAttendance = async (req, res) => {
  try {
    const { attendanceId, sessionLog, batch, date, records, teacherStatus } = req.body;
    const Batch = require('../models/Batch');

    let attendance;
    if (attendanceId) {
      attendance = await Attendance.findById(attendanceId);
    } else if (sessionLog) {
      attendance = await Attendance.findOne({ sessionLog });
    }

    if (attendance) {
      if (records && Array.isArray(records)) attendance.records = records;
      if (teacherStatus) attendance.teacherStatus = teacherStatus;
      if (date) attendance.date = date;
      await attendance.save();
    } else {
      const targetBatch = await Batch.findById(batch);
      const lectureNum = targetBatch?.currentLectureNumber || 1;
      attendance = await Attendance.create({
        batch,
        sessionLog: sessionLog || null,
        lectureNumber: lectureNum,
        date: date || new Date(),
        markedBy: req.user._id,
        teacherStatus: teacherStatus || 'Present',
        records: records || []
      });
    }

    const populated = await Attendance.findById(attendance._id)
      .populate({
        path: 'batch',
        select: 'name totalClasses teacher teachers',
        populate: [
          { path: 'teacher', select: 'name email profileImage' },
          { path: 'teachers', select: 'name email profileImage' }
        ]
      })
      .populate('records.student', 'name email rollNumber');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get attendance records for a batch
// @route   GET /api/attendance/batch/:batchId
// @access  Private
const getBatchAttendance = async (req, res) => {
  try {
    const logs = await Attendance.find({ batch: req.params.batchId })
      .populate('markedBy', 'name email profileImage')
      .populate('records.student', 'name rollNumber email phoneNumber college')
      .sort({ date: -1 });

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in student's attendance history
// @route   GET /api/attendance/my-attendance
// @access  Private/Student
const getMyAttendance = async (req, res) => {
  try {
    const logs = await Attendance.find({ 'records.student': req.user._id })
      .populate('batch', 'name')
      .sort({ date: -1 });

    const studentRecords = logs.map(log => {
      const rec = log.records.find(r => r && r.student && String(r.student._id || r.student) === String(req.user._id));
      return {
        _id: log._id,
        batchId: log.batch ? log.batch._id : null,
        batchName: log.batch ? log.batch.name : 'Enrolled Batch',
        date: log.date,
        status: rec ? rec.status : 'Present'
      };
    });

    res.json(studentRecords);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all attendance logs across all batches & courses (Admin only)
// @route   GET /api/attendance/all
// @access  Private/Admin
const getAllAttendanceReports = async (req, res) => {
  try {
    const logs = await Attendance.find({})
      .populate({
        path: 'batch',
        select: 'name course teacher teachers schedule totalClasses students',
        populate: [
          { path: 'course', select: 'title price lecturesCount' },
          { path: 'teacher', select: 'name email profileImage' },
          { path: 'teachers', select: 'name email profileImage' },
          { path: 'students', select: 'name email rollNumber phoneNumber college' }
        ]
      })
      .populate('markedBy', 'name email role profileImage')
      .populate('records.student', 'name rollNumber email phoneNumber college')
      .sort({ date: -1 });

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  markAttendance,
  getBatchAttendance,
  getMyAttendance,
  getAllAttendanceReports
};
