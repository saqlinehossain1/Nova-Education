const Batch = require('../models/Batch');
const { createNotification } = require('../utils/createNotification');

// Helper function: Check if a user ID is an assigned instructor for a batch
const isTeacherAssigned = (batch, userId) => {
  if (!batch || !userId) return false;
  const uId = userId.toString();
  const primaryId = (batch.teacher?._id || batch.teacher)?.toString();
  if (primaryId && primaryId === uId) return true;
  if (Array.isArray(batch.teachers)) {
    return batch.teachers.some(t => (t._id || t).toString() === uId);
  }
  return false;
};

// @desc    Get batches (Role-filtered)
// @route   GET /api/batches
// @access  Private
const getBatches = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') {
      query = { students: req.user._id };
    } else if (req.user.role === 'teacher') {
      query = {
        $or: [
          { teachers: req.user._id },
          { teacher: req.user._id }
        ]
      };
    }

    const batches = await Batch.find(query)
      .populate('course', 'title price duration')
      .populate('teachers', 'name email phoneNumber role profileImage')
      .populate('teacher', 'name email phoneNumber role profileImage')
      .populate('students', 'name email rollNumber phoneNumber')
      .sort({ createdAt: -1 });

    res.json(batches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create batch (Admin only)
// @route   POST /api/batches
// @access  Private/Admin
const createBatch = async (req, res) => {
  try {
    const { name, course, teacher, teachers, students, schedule, liveClassUrl } = req.body;

    const teacherList = (teachers && Array.isArray(teachers) && teachers.length > 0)
      ? teachers
      : (teacher ? [teacher] : []);

    const primaryTeacher = teacherList.length > 0 ? teacherList[0] : (teacher || null);

    const batch = await Batch.create({
      name,
      course,
      teachers: teacherList,
      teacher: primaryTeacher,
      students: students || [],
      schedule,
      liveClassUrl
    });

    const populated = await Batch.findById(batch._id)
      .populate('course')
      .populate('teachers', 'name email phoneNumber role profileImage')
      .populate('teacher', 'name email phoneNumber role profileImage')
      .populate('students');

    if (populated.students && populated.students.length > 0) {
      await createNotification({
        recipients: populated.students.map(s => s._id),
        title: 'New Batch Assignment 🎓',
        message: `You have been assigned to batch: ${name}. Check your portal workspace!`,
        type: 'batch_assignment',
        linkTab: 'batches',
        relatedId: batch._id
      });
    }

    if (teacherList.length > 0) {
      await createNotification({
        recipients: teacherList,
        title: 'Batch Instructor Assignment 👨‍🏫',
        message: `You have been assigned as instructor for batch: ${name}.`,
        type: 'batch_assignment',
        linkTab: 'batches',
        relatedId: batch._id
      });
    }

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update batch (Admin or Assigned Teacher)
// @route   PUT /api/batches/:id
// @access  Private/Admin/Teacher
const updateBatch = async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ message: 'Batch not found' });
    }

    // Teacher authorization check
    if (req.user.role === 'teacher') {
      if (!isTeacherAssigned(batch, req.user._id)) {
        return res.status(403).json({ message: 'Not authorized to update this batch' });
      }
    }

    const { name, teacher, teachers, students, schedule, liveClassUrl, currentLectureNumber, currentLectureTopic, isActive } = req.body;
    
    const oldStudentIds = (batch.students || []).map(s => String(s._id || s));
    const oldTeacherIds = (batch.teachers || []).map(t => String(t._id || t));

    if (req.user.role === 'admin' || req.user.role === 'coordinator') {
      if (name) batch.name = name;
      if (teachers && Array.isArray(teachers)) {
        batch.teachers = teachers;
        if (teachers.length > 0) batch.teacher = teachers[0];
      } else if (teacher) {
        batch.teacher = teacher;
        if (!batch.teachers || batch.teachers.length === 0) {
          batch.teachers = [teacher];
        }
      }
      if (students) batch.students = students;
      if (schedule) batch.schedule = schedule;
      if (isActive !== undefined) batch.isActive = isActive;
    }

    if (liveClassUrl !== undefined) batch.liveClassUrl = liveClassUrl;
    if (currentLectureNumber !== undefined) batch.currentLectureNumber = currentLectureNumber;
    if (currentLectureTopic !== undefined) batch.currentLectureTopic = currentLectureTopic;

    await batch.save();

    const updated = await Batch.findById(batch._id)
      .populate('course')
      .populate('teachers', 'name email phoneNumber role profileImage')
      .populate('teacher', 'name email phoneNumber role profileImage')
      .populate('students');

    if (students && Array.isArray(students)) {
      const newStudentIds = students.map(s => String(s._id || s));
      const newlyAddedStudents = newStudentIds.filter(id => !oldStudentIds.includes(id));
      if (newlyAddedStudents.length > 0) {
        await createNotification({
          recipients: newlyAddedStudents,
          title: 'New Batch Assignment 🎓',
          message: `You have been assigned to batch: ${batch.name}. Check your portal workspace!`,
          type: 'batch_assignment',
          linkTab: 'batches',
          relatedId: batch._id
        });
      }
    }

    if (teachers && Array.isArray(teachers)) {
      const newTeacherIds = teachers.map(t => String(t._id || t));
      const newlyAddedTeachers = newTeacherIds.filter(id => !oldTeacherIds.includes(id));
      if (newlyAddedTeachers.length > 0) {
        await createNotification({
          recipients: newlyAddedTeachers,
          title: 'Batch Instructor Assignment 👨‍🏫',
          message: `You have been assigned as instructor for batch: ${batch.name}.`,
          type: 'batch_assignment',
          linkTab: 'batches',
          relatedId: batch._id
        });
      }
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete batch (Admin only)
// @route   DELETE /api/batches/:id
// @access  Private/Admin
const deleteBatch = async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ message: 'Batch not found' });
    }

    await Batch.findByIdAndDelete(req.params.id);
    res.json({ message: 'Batch deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get detailed Batch Analytics & Report
// @route   GET /api/batches/:id/report
// @access  Private
const getBatchReport = async (req, res) => {
  try {
    const Attendance = require('../models/Attendance');
    const StudyMaterial = require('../models/StudyMaterial');

    const batch = await Batch.findById(req.params.id)
      .populate('course', 'title price duration lecturesCount')
      .populate('teacher', 'name email phoneNumber profileImage')
      .populate('students', 'name email rollNumber phoneNumber college');

    if (!batch) {
      return res.status(404).json({ message: 'Batch cohort not found' });
    }

    // Verify access permission
    if (req.user.role === 'student') {
      const isEnrolled = (batch.students || []).some(s => s._id.toString() === req.user._id.toString());
      if (!isEnrolled) {
        return res.status(403).json({ message: 'Not authorized to access this batch report' });
      }
    } else if (req.user.role === 'teacher') {
      if (!isTeacherAssigned(batch, req.user._id)) {
        return res.status(403).json({ message: 'Not authorized to access this batch report' });
      }
    }

    // Fetch all attendance logs for this batch
    const attendanceLogs = await Attendance.find({ batch: req.params.id })
      .populate('markedBy', 'name email role')
      .populate('records.student', 'name email rollNumber')
      .sort({ date: -1 });

    // Fetch all study materials & playbacks for this batch
    const materials = await StudyMaterial.find({ batch: req.params.id })
      .populate('uploadedBy', 'name email role')
      .sort({ createdAt: -1 });

    const totalSessionsConducted = attendanceLogs.length;
    const totalProgramClasses = (batch.course && batch.course.lecturesCount) ? batch.course.lecturesCount : (batch.totalClasses || 24);
    const lecturesProgressPercent = Math.min(100, Math.round((totalSessionsConducted / totalProgramClasses) * 100));

    // Calculate student roster metrics
    const studentStatsMap = {};
    (batch.students || []).forEach(st => {
      studentStatsMap[st._id.toString()] = {
        student: st,
        presentCount: 0,
        absentCount: 0,
        lateCount: 0,
        totalClasses: totalSessionsConducted,
        attendanceRate: 100
      };
    });

    attendanceLogs.forEach(log => {
      (log.records || []).forEach(r => {
        const sId = r.student ? (r.student._id ? r.student._id.toString() : r.student.toString()) : null;
        if (sId && studentStatsMap[sId]) {
          if (r.status === 'Present') studentStatsMap[sId].presentCount += 1;
          else if (r.status === 'Late') studentStatsMap[sId].lateCount += 1;
          else if (r.status === 'Absent') studentStatsMap[sId].absentCount += 1;
        }
      });
    });

    let overallTotalPresents = 0;
    let overallPossiblePresents = (batch.students?.length || 0) * totalSessionsConducted;

    Object.keys(studentStatsMap).forEach(sId => {
      const item = studentStatsMap[sId];
      const attended = item.presentCount + item.lateCount;
      overallTotalPresents += attended;
      item.attendanceRate = totalSessionsConducted > 0 
        ? Math.round((attended / totalSessionsConducted) * 100) 
        : 100;
    });

    const averageBatchAttendanceRate = overallPossiblePresents > 0
      ? Math.round((overallTotalPresents / overallPossiblePresents) * 100)
      : 100;

    // Role Scoping: If user is a student, only return their personal attendance record & stats!
    let studentRoster = Object.values(studentStatsMap);
    let myPersonalStats = null;

    if (req.user.role === 'student') {
      myPersonalStats = studentStatsMap[req.user._id.toString()] || null;
      studentRoster = myPersonalStats ? [myPersonalStats] : [];
    }

    // Fetch all session duration logs for this batch
    const SessionLog = require('../models/SessionLog');
    const sessionLogs = await SessionLog.find({ batch: req.params.id })
      .populate('teacher', 'name email phoneNumber')
      .sort({ startTime: -1 });

    const totalEnrolled = batch.students?.length || 0;

    const detailedSessionsList = sessionLogs.map(log => {
      const logDateStr = log.startTime ? new Date(log.startTime).toISOString().split('T')[0] : null;
      
      const matchingAttendance = attendanceLogs.find(att => {
        const attDateStr = att.date ? new Date(att.date).toISOString().split('T')[0] : null;
        return attDateStr === logDateStr;
      });

      let presentCount = 0;
      let totalStudentsCount = totalEnrolled;

      if (matchingAttendance && matchingAttendance.records && matchingAttendance.records.length > 0) {
        presentCount = matchingAttendance.records.filter(r => r.status === 'Present' || r.status === 'Late').length;
        totalStudentsCount = matchingAttendance.records.length;
      } else {
        presentCount = totalEnrolled;
      }

      const attendancePercent = totalStudentsCount > 0 ? Math.round((presentCount / totalStudentsCount) * 100) : 100;

      return {
        _id: log._id,
        lectureNumber: log.lectureNumber,
        topic: log.topic,
        dayOfWeek: log.dayOfWeek,
        date: log.startTime,
        startTime: log.startTime,
        endTime: log.endTime,
        durationMinutes: log.durationMinutes || 0,
        status: log.status,
        liveClassUrl: log.liveClassUrl,
        teacher: log.teacher,
        presentCount,
        totalStudentsCount,
        attendancePercent
      };
    });

    res.json({
      batch: {
        _id: batch._id,
        name: batch.name,
        course: batch.course,
        teacher: batch.teacher,
        schedule: batch.schedule,
        liveClassUrl: batch.liveClassUrl,
        totalClasses: totalProgramClasses,
        studentsCount: batch.students?.length || 0
      },
      summary: {
        totalSessionsConducted: Math.max(totalSessionsConducted, sessionLogs.length),
        totalProgramClasses,
        lecturesProgressPercent: Math.min(100, Math.round((Math.max(totalSessionsConducted, sessionLogs.length) / totalProgramClasses) * 100)),
        averageBatchAttendanceRate,
        materialsCount: materials.length,
        recordedClassesCount: materials.filter(m => m.category === 'Recorded Class').length
      },
      myPersonalStats,
      studentRoster,
      sessionLogs: detailedSessionsList,
      attendanceLogs: req.user.role === 'student'
        ? attendanceLogs.map(l => ({
            _id: l._id,
            date: l.date,
            teacherStatus: l.teacherStatus,
            myStatus: (l.records.find(r => (r.student?._id || r.student)?.toString() === req.user._id.toString()) || {}).status || 'Present'
          }))
        : attendanceLogs,
      materials
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Start live class session for a batch
// @route   PUT /api/batches/:id/start-class
// @access  Private/Teacher/Admin
const startBatchClass = async (req, res) => {
  try {
    const SessionLog = require('../models/SessionLog');
    const batch = await Batch.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ message: 'Batch not found' });
    }

    if (req.user.role === 'teacher') {
      if (!isTeacherAssigned(batch, req.user._id)) {
        return res.status(403).json({ message: 'Not authorized to manage this batch' });
      }
    }

    const { liveClassUrl, currentLectureNumber, currentLectureTopic } = req.body;
    const now = new Date();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayOfWeek = days[now.getDay()];

    const targetLectureNum = parseInt(currentLectureNumber, 10) || batch.currentLectureNumber || 1;
    const targetTopic = currentLectureTopic !== undefined ? currentLectureTopic : (batch.currentLectureTopic || '');
    const activeUrl = liveClassUrl || batch.liveClassUrl || 'https://meet.google.com/nova-class';

    const Attendance = require('../models/Attendance');
    let sessionLog = null;

    if (batch.classStatus === 'Live' && batch.currentSessionLog) {
      // CLASS IS ALREADY LIVE: Update link & topic without resetting timer or creating duplicate logs!
      sessionLog = await SessionLog.findById(batch.currentSessionLog);
      if (sessionLog) {
        sessionLog.liveClassUrl = activeUrl;
        sessionLog.topic = targetTopic;
        sessionLog.lectureNumber = targetLectureNum;
        await sessionLog.save();
      }

      const attendanceRecord = await Attendance.findOne({ sessionLog: batch.currentSessionLog });
      if (attendanceRecord) {
        attendanceRecord.topic = targetTopic;
        attendanceRecord.lectureNumber = targetLectureNum;
        await attendanceRecord.save();
      }
    } else {
      // FRESH CLASS START: Create session log & initialize active session timer
      sessionLog = await SessionLog.create({
        batch: batch._id,
        course: batch.course,
        teacher: req.user._id,
        lectureNumber: targetLectureNum,
        topic: targetTopic,
        startTime: now,
        status: 'Live',
        liveClassUrl: activeUrl,
        dayOfWeek,
        scheduledTime: batch.schedule
      });

      const enrolledStudentIds = (batch.students || []).map(s => s._id ? s._id : s);
      const initialRecords = enrolledStudentIds.map(stId => ({
        student: stId,
        status: 'Present'
      }));

      await Attendance.create({
        batch: batch._id,
        sessionLog: sessionLog._id,
        lectureNumber: targetLectureNum,
        topic: targetTopic,
        date: now,
        markedBy: req.user._id,
        teacherStatus: 'Present',
        records: initialRecords
      });

      batch.activeSessionStartTime = now;
      batch.currentSessionLog = sessionLog._id;
    }

    batch.liveClassUrl = activeUrl;
    batch.currentLectureNumber = targetLectureNum;
    batch.currentLectureTopic = targetTopic;
    batch.classStatus = 'Live';

    await batch.save();

    const updated = await Batch.findById(batch._id)
      .populate('course')
      .populate('teachers')
      .populate('teacher')
      .populate({
        path: 'students',
        select: 'name email rollNumber phoneNumber college'
      })
      .populate('currentSessionLog');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    End live class session and auto-advance batch to next lecture
// @route   PUT /api/batches/:id/end-class
// @access  Private/Teacher/Admin
const endBatchClass = async (req, res) => {
  try {
    const SessionLog = require('../models/SessionLog');
    const Attendance = require('../models/Attendance');

    const batch = await Batch.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ message: 'Batch not found' });
    }

    if (req.user.role === 'teacher') {
      if (!isTeacherAssigned(batch, req.user._id)) {
        return res.status(403).json({ message: 'Not authorized to manage this batch' });
      }
    }

    const { records, teacherStatus } = req.body;
    const endTime = new Date();
    let sessionLog = null;

    if (batch.currentSessionLog) {
      sessionLog = await SessionLog.findById(batch.currentSessionLog);
    }
    if (!sessionLog) {
      sessionLog = await SessionLog.findOne({ batch: batch._id, status: 'Live' }).sort({ createdAt: -1 });
    }

    const startTime = sessionLog?.startTime || batch.activeSessionStartTime || new Date(Date.now() - 30 * 60000);
    const durationMs = endTime.getTime() - new Date(startTime).getTime();
    const durationMinutes = Math.max(1, Math.round(durationMs / 60000));

    // Automated Teacher Attendance Rule based on Course Threshold:
    // If duration < course.teacherAttendanceThresholdMinutes -> Teacher is marked 'Absent'
    // If duration >= course.teacherAttendanceThresholdMinutes -> Teacher is marked 'Present'
    const Course = require('../models/Course');
    const courseObj = batch.course ? await Course.findById(batch.course._id || batch.course) : null;
    const thresholdMinutes = courseObj?.teacherAttendanceThresholdMinutes ? Number(courseObj.teacherAttendanceThresholdMinutes) : 90;

    const autoTeacherStatus = durationMinutes >= thresholdMinutes ? 'Present' : 'Absent';
    const finalTeacherStatus = teacherStatus || autoTeacherStatus;

    if (sessionLog) {
      sessionLog.endTime = endTime;
      sessionLog.durationMinutes = durationMinutes;
      sessionLog.status = 'Completed';
      await sessionLog.save();
    }

    const completedNum = batch.currentLectureNumber || 1;
    const completedTopic = batch.currentLectureTopic || '';

    // Finalize bound Attendance log
    let attendanceRecord = null;
    if (sessionLog) {
      attendanceRecord = await Attendance.findOne({ sessionLog: sessionLog._id });
    }
    if (!attendanceRecord) {
      attendanceRecord = await Attendance.findOne({ batch: batch._id }).sort({ createdAt: -1 });
    }

    if (attendanceRecord) {
      if (records && Array.isArray(records) && records.length > 0) {
        attendanceRecord.records = records;
      }
      attendanceRecord.teacherStatus = finalTeacherStatus;
      attendanceRecord.date = endTime;
      await attendanceRecord.save();
    } else {
      const enrolledStudentIds = (batch.students || []).map(s => s._id ? s._id : s);
      const finalRecords = (records && Array.isArray(records) && records.length > 0)
        ? records
        : enrolledStudentIds.map(stId => ({ student: stId, status: 'Present' }));

      await Attendance.create({
        batch: batch._id,
        sessionLog: sessionLog?._id,
        lectureNumber: completedNum,
        topic: completedTopic,
        date: endTime,
        markedBy: req.user._id,
        teacherStatus: finalTeacherStatus,
        records: finalRecords
      });
    }

    // Record into completedLectures array
    batch.completedLectures.push({
      lectureNumber: completedNum,
      topic: completedTopic,
      startTime: startTime,
      endedAt: endTime,
      date: endTime,
      durationMinutes: durationMinutes,
      sessionLog: sessionLog?._id
    });

    batch.lastConductedLecture = completedNum;
    batch.classStatus = 'Scheduled';
    batch.liveClassUrl = ''; // Clear live URL so students don't join ended session
    batch.activeSessionStartTime = null;
    batch.currentSessionLog = null;
    
    // Auto-advance pointer to next lecture if totalClasses not reached
    const maxClasses = batch.totalClasses || 24;
    if (completedNum < maxClasses) {
      batch.currentLectureNumber = completedNum + 1;
      batch.currentLectureTopic = '';
    } else {
      batch.classStatus = 'Completed';
    }

    await batch.save();

    const updated = await Batch.findById(batch._id)
      .populate('course')
      .populate('teacher')
      .populate('students');

    res.json({
      batch: updated,
      sessionSummary: {
        lectureNumber: completedNum,
        topic: completedTopic,
        startTime,
        endTime,
        durationMinutes
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get session duration logs (Admin & Teacher)
// @route   GET /api/batches/session-logs
// @access  Private
const getSessionLogs = async (req, res) => {
  try {
    const SessionLog = require('../models/SessionLog');
    const { teacherId, batchId, startDate, endDate } = req.query;

    let query = {};
    if (req.user.role === 'teacher') {
      query.teacher = req.user._id;
    } else if (teacherId) {
      query.teacher = teacherId;
    }

    if (batchId) {
      query.batch = batchId;
    }

    if (startDate || endDate) {
      query.startTime = {};
      if (startDate) query.startTime.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.startTime.$lte = end;
      }
    }

    const logs = await SessionLog.find(query)
      .populate('batch', 'name schedule')
      .populate('course', 'title price')
      .populate('teacher', 'name email phoneNumber profileImage')
      .sort({ startTime: -1 });

    const totalSessions = logs.length;
    const completedSessions = logs.filter(l => l.status === 'Completed');
    const totalDurationMinutes = completedSessions.reduce((acc, curr) => acc + (curr.durationMinutes || 0), 0);
    const totalTeachingHours = parseFloat((totalDurationMinutes / 60).toFixed(2));
    const avgDurationMinutes = completedSessions.length > 0 
      ? Math.round(totalDurationMinutes / completedSessions.length) 
      : 0;
    const activeLiveCount = logs.filter(l => l.status === 'Live').length;

    res.json({
      logs,
      summary: {
        totalSessions,
        completedSessionsCount: completedSessions.length,
        totalTeachingHours,
        totalDurationMinutes,
        avgDurationMinutes,
        activeLiveCount
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBatches,
  createBatch,
  updateBatch,
  deleteBatch,
  getBatchReport,
  startBatchClass,
  endBatchClass,
  getSessionLogs
};

