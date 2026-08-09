const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { createNotification } = require('../utils/createNotification');

// @desc    Process course checkout / payment simulation (Public Guest Payout + Account Creation)
// @route   POST /api/enroll/checkout
// @access  Public
const checkoutCourse = async (req, res) => {
  try {
    const { 
      courseId, 
      paymentMethod, 
      amount, 
      name, 
      email, 
      phoneNumber, 
      college, 
      district, 
      preferredUniversity,
      academicCategory
    } = req.body;

    if (!courseId || !paymentMethod || amount === undefined || !name || !email || !phoneNumber) {
      return res.status(400).json({ message: 'Missing required guest checkout or payment fields' });
    }

    // Verify course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if an account already exists with this email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists. Please log in to purchase.' });
    }

    // Check if an enrollment already exists for this email and course
    const existingEnrollment = await Enrollment.findOne({ email, course: courseId });
    if (existingEnrollment) {
      return res.status(400).json({ message: 'This email is already registered for this course.' });
    }

    // Generate unique roll number
    const count = await User.countDocuments({ role: 'student' });
    const rollNumber = `NOVA-${1001 + count}`;

    // Automatically generate a secure random password for the student
    const rawPassword = 'NOVA-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(rawPassword, salt);

    // Default Study Planner items
    const defaultStudyPlanner = [
      { week: 1, task: `Review ${course.title} Syllabus and Notes`, completed: false },
      { week: 1, task: 'Complete Initial Diagnostic mock exam', completed: false },
      { week: 2, task: 'Submit first writing essay response for critique', completed: false },
      { week: 2, task: 'Participate in the online Student Discussion Forum', completed: false }
    ];

    // Create the Student User account directly (approved and active)
    const newStudent = await User.create({
      name,
      email,
      password: hashedPassword,
      rawPassword: rawPassword,
      role: 'student',
      phoneNumber,
      college,
      district,
      preferredUniversity,
      rollNumber,
      academicCategory: academicCategory || 'SSC/HSC',
      isApproved: true,
      enrolledCourses: [course._id],
      attendanceScore: 100,
      weeklyProgress: 0,
      mockRanking: 0,
      predictedIeltsBand: course.title.toLowerCase().includes('ielts') ? 5.5 : 0.0,
      studyPlanner: defaultStudyPlanner
    });

    // Create the completed enrollment record
    const mockTransactionId = paymentMethod === 'Free' 
      ? 'FREE-' + Math.random().toString(36).substring(2, 10).toUpperCase()
      : 'BKASH-' + Math.random().toString(36).substring(2, 10).toUpperCase();

    const enrollment = await Enrollment.create({
      student: newStudent._id,
      name,
      email,
      phoneNumber,
      college,
      district,
      preferredUniversity,
      rollNumber,
      course: courseId,
      paymentDetails: {
        transactionId: mockTransactionId,
        amount: Number(amount),
        paymentMethod,
        status: 'Completed',
        paymentTime: new Date()
      }
    });

    // Notify all Admins & Coordinators in-app
    const adminAndCoords = await User.find({ role: { $in: ['admin', 'coordinator'] } }).select('_id');
    if (adminAndCoords.length > 0) {
      await createNotification({
        recipients: adminAndCoords.map(u => u._id),
        title: 'New Student Enrollment 💳',
        message: `${name} (${rollNumber}) enrolled in ${course.title} via ${paymentMethod === 'Free' ? 'Free Access' : 'bKash'}.`,
        type: 'general',
        linkTab: 'students',
        relatedId: enrollment._id
      });
    }

    res.status(201).json({
      success: true,
      message: 'Enrollment completed successfully. Credentials created.',
      enrollment,
      credentials: {
        email,
        password: rawPassword,
        rollNumber
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during guest checkout' });
  }
};

module.exports = {
  checkoutCourse,
};
