const User = require('../models/User');

// @desc    Get student progress metrics by roll number (for Parent Portal)
// @route   GET /api/parent/student/:rollNumber
// @access  Public (Guest lookup)
const getStudentByRollNumber = async (req, res) => {
  try {
    const { rollNumber } = req.params;

    if (!rollNumber) {
      return res.status(400).json({ message: 'Please provide a student roll number' });
    }

    // Find student (case insensitive match)
    const student = await User.findOne({ 
      rollNumber: { $regex: new RegExp('^' + rollNumber + '$', 'i') },
      role: 'student' 
    })
    .select('name rollNumber attendanceScore weeklyProgress mockRanking predictedIeltsBand missedClassesCount studyPlanner')
    .populate('enrolledCourses', 'title');

    if (!student) {
      return res.status(404).json({ message: 'No student found matching this Roll Number' });
    }

    res.json(student);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error searching student roll number' });
  }
};

module.exports = {
  getStudentByRollNumber
};
