const User = require('../models/User');

// @desc    Get all students with details (for teacher/admin gradebook/CRM)
// @route   GET /api/teacher/students
// @access  Private (Teacher/Admin)
const getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('-password')
      .populate('enrolledCourses', 'title price')
      .sort({ createdAt: -1 });

    res.json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving students list' });
  }
};

// @desc    Update student grades / performance metrics
// @route   PUT /api/teacher/students/:id/metrics
// @access  Private (Teacher/Admin)
const updateStudentMetrics = async (req, res) => {
  try {
    const { attendanceScore, weeklyProgress, mockRanking, predictedIeltsBand, missedClassesCount } = req.body;

    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (attendanceScore !== undefined) student.attendanceScore = Number(attendanceScore);
    if (weeklyProgress !== undefined) student.weeklyProgress = Number(weeklyProgress);
    if (mockRanking !== undefined) student.mockRanking = Number(mockRanking);
    if (predictedIeltsBand !== undefined) student.predictedIeltsBand = Number(predictedIeltsBand);
    if (missedClassesCount !== undefined) student.missedClassesCount = Number(missedClassesCount);

    await student.save();

    res.json({
      message: 'Student metrics updated successfully',
      student
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating student metrics' });
  }
};

// @desc    Update student CRM follow-up details (for missed classes, etc.)
// @route   PUT /api/teacher/students/:id/followup
// @access  Private (Teacher/Admin)
const updateStudentFollowup = async (req, res) => {
  try {
    const { followUpStatus, followUpNotes } = req.body;

    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (followUpStatus) student.followUpStatus = followUpStatus;
    if (followUpNotes !== undefined) student.followUpNotes = followUpNotes;

    await student.save();

    res.json({
      message: 'CRM follow-up details updated successfully',
      student
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating CRM follow-up' });
  }
};

// @desc    Grade / comment on student writing task submission
// @route   PUT /api/teacher/students/:id/writing
// @access  Private (Teacher/Admin)
const commentOnWritingSubmission = async (req, res) => {
  try {
    const { submissionId, teacherComments } = req.body;

    if (!submissionId || teacherComments === undefined) {
      return res.status(400).json({ message: 'Please provide submissionId and teacherComments' });
    }

    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const submission = student.writingSubmissions.id(submissionId);
    if (!submission) {
      return res.status(404).json({ message: 'Writing submission not found' });
    }

    submission.teacherComments = teacherComments;
    await student.save();

    res.json({
      message: 'Teacher comments updated successfully',
      student
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating essay comments' });
  }
};

module.exports = {
  getStudents,
  updateStudentMetrics,
  updateStudentFollowup,
  commentOnWritingSubmission
};
