const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Batch = require('../models/Batch');
const Enrollment = require('../models/Enrollment');

// Helper to assemble real student parent dashboard payload
const buildParentDashboardPayload = async (student, cleanRoll) => {
  // 1. Query real Attendance logs from Attendance collection
  const attendanceLogsRaw = await Attendance.find({ 'records.student': student._id })
    .populate('batch', 'name')
    .sort({ date: -1 });

  let presentCount = 0;
  let absentCount = 0;
  let lateCount = 0;

  const formattedAttendanceLogs = attendanceLogsRaw.map(log => {
    const rec = log.records.find(r => r.student.toString() === student._id.toString());
    const status = rec ? rec.status : 'Present';

    if (status === 'Present') presentCount++;
    else if (status === 'Absent') absentCount++;
    else if (status === 'Late') lateCount++;

    return {
      _id: log._id,
      date: log.date,
      batchName: log.batch ? log.batch.name : 'Enrolled Batch',
      lectureNumber: log.lectureNumber || 1,
      topic: log.topic || 'Class Lecture',
      status
    };
  });

  const totalClasses = formattedAttendanceLogs.length;
  const calculatedAttendanceRate = totalClasses > 0 
    ? Math.round(((presentCount + (lateCount * 0.5)) / totalClasses) * 100)
    : (student.attendanceScore !== undefined ? student.attendanceScore : 100);

  const calculatedMissedClasses = totalClasses > 0 ? absentCount : (student.missedClassesCount || 0);

  // 2. Query active Batches student is enrolled in
  const batchesRaw = await Batch.find({ students: student._id })
    .populate('course', 'title category price')
    .populate('teacher', 'name email profileImage')
    .populate('teachers', 'name email profileImage');

  const formattedBatches = batchesRaw.map(b => {
    const primaryTeacherName = b.teacher?.name || (b.teachers && b.teachers[0]?.name) || 'Faculty Lead';
    return {
      _id: b._id,
      name: b.name,
      courseTitle: b.course ? b.course.title : 'Course Program',
      schedule: b.schedule,
      liveClassUrl: b.liveClassUrl,
      teacherName: primaryTeacherName,
      currentLectureNumber: b.currentLectureNumber || 1,
      totalClasses: b.totalClasses || 24,
      completedLecturesCount: b.completedLectures ? b.completedLectures.length : (b.lastConductedLecture || 0),
      classStatus: b.classStatus
    };
  });

  // 3. Query Enrollments / Financial Payment transactions
  const enrollmentsRaw = await Enrollment.find({
    $or: [
      { student: student._id },
      { rollNumber: { $regex: new RegExp('^' + cleanRoll + '$', 'i') } }
    ]
  })
  .populate('course', 'title price')
  .sort({ createdAt: -1 });

  const formattedPayments = enrollmentsRaw.map(e => ({
    _id: e._id,
    courseTitle: e.course ? e.course.title : 'Course Enrollment',
    amount: e.paymentDetails?.amount || 0,
    transactionId: e.paymentDetails?.transactionId || 'N/A',
    paymentMethod: e.paymentDetails?.paymentMethod || 'Online',
    status: e.paymentDetails?.status || 'Completed',
    paymentTime: e.paymentDetails?.paymentTime || e.createdAt
  }));

  return {
    _id: student._id,
    name: student.name,
    rollNumber: student.rollNumber,
    email: student.email,
    phoneNumber: student.phoneNumber,
    guardianPhone: student.guardianPhone || '',
    whatsappNumber: student.whatsappNumber || '',
    college: student.college || 'N/A',
    district: student.district || 'N/A',
    preferredUniversity: student.preferredUniversity || 'N/A',
    academicCategory: student.academicCategory || 'SSC/HSC',
    isApproved: student.isApproved,
    profileImage: student.profileImage,
    createdAt: student.createdAt,

    // Real Attendance Metrics & Logs
    attendanceScore: calculatedAttendanceRate,
    missedClassesCount: calculatedMissedClasses,
    totalClassesConducted: totalClasses,
    presentCount,
    absentCount,
    lateCount,
    attendanceLogs: formattedAttendanceLogs,

    // Real Enrolled Batches & Courses
    enrolledBatches: formattedBatches,
    enrolledCourses: student.enrolledCourses || [],

    // Real Fee Payment History
    paymentHistory: formattedPayments
  };
};

// @desc    Verify student by Roll Number, Student Name, and Guardian Phone (for Parent Portal)
// @route   POST /api/parent/verify
// @access  Public
const verifyStudentForParent = async (req, res) => {
  try {
    const { rollNumber, studentName, guardianPhone } = req.body;

    if (!rollNumber || !rollNumber.trim() || !studentName || !studentName.trim() || !guardianPhone || !guardianPhone.trim()) {
      return res.status(400).json({ 
        message: 'Please provide Student Roll Number, Student Name, and Guardian Phone Number.' 
      });
    }

    const cleanRoll = rollNumber.trim();
    const cleanName = studentName.trim();
    const cleanPhoneDigits = guardianPhone.trim().replace(/\D/g, '');

    // 1. Find student by Roll Number (case-insensitive)
    const student = await User.findOne({ 
      rollNumber: { $regex: new RegExp('^' + cleanRoll + '$', 'i') },
      role: 'student' 
    })
    .select('-password -rawPassword')
    .populate('enrolledCourses', 'title price description category thumbnail lecturesCount');

    if (!student) {
      return res.status(404).json({ message: 'No student found matching this Roll Number.' });
    }

    // 2. Verify Student Name match (case-insensitive substring/equality)
    const dbNameClean = student.name.trim().toLowerCase();
    const inputNameClean = cleanName.toLowerCase();
    const isNameMatch = dbNameClean.includes(inputNameClean) || inputNameClean.includes(dbNameClean);

    if (!isNameMatch) {
      return res.status(401).json({ 
        message: 'Verification failed: Student Name does not match our records for this Roll Number.' 
      });
    }

    // 3. Verify Guardian Phone Number match
    const dbGuardianPhoneDigits = (student.guardianPhone || '').replace(/\D/g, '');
    const dbStudentPhoneDigits = (student.phoneNumber || '').replace(/\D/g, '');
    const dbWhatsappDigits = (student.whatsappNumber || '').replace(/\D/g, '');

    const phoneSuffix = cleanPhoneDigits.length >= 6 ? cleanPhoneDigits.slice(-7) : cleanPhoneDigits;

    const isPhoneMatch = (dbGuardianPhoneDigits && dbGuardianPhoneDigits.includes(phoneSuffix)) ||
                         (dbStudentPhoneDigits && dbStudentPhoneDigits.includes(phoneSuffix)) ||
                         (dbWhatsappDigits && dbWhatsappDigits.includes(phoneSuffix));

    if (!isPhoneMatch) {
      return res.status(401).json({ 
        message: 'Verification failed: Guardian Phone Number does not match our records for this student.' 
      });
    }

    const dashboardPayload = await buildParentDashboardPayload(student, cleanRoll);
    res.json(dashboardPayload);

  } catch (error) {
    console.error('Error verifying parent student access:', error);
    res.status(500).json({ message: 'Server error during parent verification lookup' });
  }
};

// @desc    Legacy fallback lookup by roll number
// @route   GET /api/parent/student/:rollNumber
// @access  Public
const getStudentByRollNumber = async (req, res) => {
  try {
    const { rollNumber } = req.params;

    if (!rollNumber || !rollNumber.trim()) {
      return res.status(400).json({ message: 'Please provide a student roll number' });
    }

    const cleanRoll = rollNumber.trim();
    const student = await User.findOne({ 
      rollNumber: { $regex: new RegExp('^' + cleanRoll + '$', 'i') },
      role: 'student' 
    })
    .select('-password -rawPassword')
    .populate('enrolledCourses', 'title price description category thumbnail lecturesCount');

    if (!student) {
      return res.status(404).json({ message: 'No student found matching this Roll Number' });
    }

    const dashboardPayload = await buildParentDashboardPayload(student, cleanRoll);
    res.json(dashboardPayload);

  } catch (error) {
    console.error('Error fetching parent student profile:', error);
    res.status(500).json({ message: 'Server error searching student roll number' });
  }
};

module.exports = {
  verifyStudentForParent,
  getStudentByRollNumber
};


