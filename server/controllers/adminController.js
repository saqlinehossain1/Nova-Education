const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// @desc    Get dashboard metrics (stats)
// @route   GET /api/admin/stats
// @access  Private/Admin
const getStats = async (req, res) => {
  try {
    const studentsCount = await User.countDocuments({ role: 'student' });
    const teachersCount = await User.countDocuments({ role: 'teacher' });
    const coursesCount = await Course.countDocuments({ isActive: true });
    
    const enrollments = await Enrollment.find({ 'paymentDetails.status': 'Completed' });
    const enrollmentsCount = enrollments.length;
    const totalRevenue = enrollments.reduce((acc, curr) => acc + (curr.paymentDetails.amount || 0), 0);

    res.json({
      studentsCount,
      teachersCount,
      coursesCount,
      enrollmentsCount,
      totalRevenue
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching statistics' });
  }
};

// @desc    Get list of all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').populate('enrolledCourses', 'title price segment').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching users list' });
  }
};

// @desc    Update a user role
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!role || !['student', 'teacher', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent removing own admin privileges
    if (user._id.toString() === req.user.id && role !== 'admin') {
      return res.status(400).json({ message: 'You cannot revoke your own admin rights' });
    }

    user.role = role;
    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      message: 'Role updated successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating user role' });
  }
};

// @desc    Get all course enrollments
// @route   GET /api/admin/enrollments
// @access  Private/Admin
const getAllEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({})
      .populate('student', 'name email phoneNumber college')
      .populate('course', 'title price')
      .sort({ createdAt: -1 });

    res.json(enrollments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching enrollments list' });
  }
};

// @desc    Get pending registrations (unapproved users)
// @route   GET /api/admin/pending-approvals
// @access  Private/Admin
const getPendingApprovals = async (req, res) => {
  try {
    const pendingUsers = await User.find({ isApproved: false, role: 'student' }).sort({ createdAt: -1 });
    res.json(pendingUsers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching pending approvals' });
  }
};

// @desc    Approve a student registration request & link enrollments
// @route   PUT /api/admin/users/:id/approve
// @access  Private/Admin
const approveUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.isApproved) {
      return res.status(400).json({ message: 'User is already approved' });
    }

    // Check if there is an enrollment matching this user's rollNumber
    const enrollment = await Enrollment.findOne({ rollNumber: user.rollNumber });

    if (enrollment) {
      // Link student account to enrollment
      enrollment.student = user._id;
      await enrollment.save();

      // Push course to user's enrolledCourses list
      if (!user.enrolledCourses.includes(enrollment.course)) {
        user.enrolledCourses.push(enrollment.course);
      }
    }

    user.isApproved = true;
    await user.save();

    res.json({
      message: 'Account approved successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isApproved: user.isApproved,
        enrolledCourses: user.enrolledCourses
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during account approval' });
  }
};

// @desc    Update any user profile (Admin only)
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
const updateUserByAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const {
      name, email, phoneNumber, college, district, preferredUniversity,
      rollNumber, isApproved, role, attendanceScore, weeklyProgress,
      mockRanking, predictedIeltsBand, missedClassesCount, followUpStatus, followUpNotes,
      address, institute, paymentType, paymentAmount, password, adminPermissions,
      guardianPhone, whatsappNumber, academicCategory
    } = req.body;

    if (name) user.name = name;
    if (email) user.email = email;
    if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;
    if (college !== undefined) user.college = college;
    if (district !== undefined) user.district = district;
    if (preferredUniversity !== undefined) user.preferredUniversity = preferredUniversity;
    if (rollNumber !== undefined) user.rollNumber = rollNumber;
    if (academicCategory !== undefined) user.academicCategory = academicCategory;
    if (guardianPhone !== undefined) user.guardianPhone = guardianPhone;
    if (whatsappNumber !== undefined) user.whatsappNumber = whatsappNumber;
    if (isApproved !== undefined) user.isApproved = isApproved;
    if (role !== undefined) user.role = role;
    if (attendanceScore !== undefined) user.attendanceScore = Number(attendanceScore);
    if (weeklyProgress !== undefined) user.weeklyProgress = Number(weeklyProgress);
    if (mockRanking !== undefined) user.mockRanking = Number(mockRanking);
    if (predictedIeltsBand !== undefined) user.predictedIeltsBand = Number(predictedIeltsBand);
    if (missedClassesCount !== undefined) user.missedClassesCount = Number(missedClassesCount);
    if (followUpStatus) user.followUpStatus = followUpStatus;
    if (followUpNotes !== undefined) user.followUpNotes = followUpNotes;
    
    // Teacher specific fields
    if (address !== undefined) user.address = address;
    if (institute !== undefined) user.institute = institute;
    if (paymentType !== undefined) user.paymentType = paymentType;
    if (paymentAmount !== undefined) user.paymentAmount = Number(paymentAmount);

    // Update password if provided
    if (password && password.trim() !== '') {
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
      user.rawPassword = password;
    }

    // Update admin permissions if the current user is a super admin
    const isSuperAdmin = req.user.role === 'admin' && (!req.user.adminPermissions || req.user.adminPermissions.length === 0 || req.user.adminPermissions.includes('super_admin'));
    if (adminPermissions !== undefined && isSuperAdmin) {
      user.adminPermissions = adminPermissions;
    }

    // Update enrolledCourses for student if provided
    if (req.body.enrolledCourses !== undefined && Array.isArray(req.body.enrolledCourses)) {
      const newCourseIds = req.body.enrolledCourses.map(cId => String(typeof cId === 'object' && cId ? cId._id : cId)).filter(Boolean);
      const oldCourseIds = (user.enrolledCourses || []).map(cId => String(typeof cId === 'object' && cId ? cId._id : cId));

      const addedCourseIds = newCourseIds.filter(id => !oldCourseIds.includes(id));
      user.enrolledCourses = newCourseIds;

      if (addedCourseIds.length > 0) {
        try {
          await Enrollment.collection.dropIndex('rollNumber_1');
        } catch (e) {}

        for (let i = 0; i < addedCourseIds.length; i++) {
          const cId = addedCourseIds[i];
          const existingEnrollment = await Enrollment.findOne({ student: user._id, course: cId });
          if (!existingEnrollment) {
            await Enrollment.create({
              student: user._id,
              name: user.name,
              email: user.email,
              phoneNumber: user.phoneNumber || user.guardianPhone || 'N/A',
              rollNumber: user.rollNumber || ('STD-' + Math.floor(10000 + Math.random() * 90000)),
              course: cId,
              paymentDetails: {
                paymentMethod: 'Admin Enrolled (Profile Update)',
                transactionId: 'ADMIN-UPD-' + Date.now() + '-' + i,
                amount: 0,
                status: 'Completed'
              }
            });
          }
        }
      }
    }

    await user.save();
    const updatedUser = await User.findById(user._id).populate('enrolledCourses', 'title price segment');
    res.json({ message: 'User updated successfully', user: updatedUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle user status (Activate / Deactivate)
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Private/Admin
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isApproved = !user.isApproved;
    await user.save();

    res.json({ message: `Account ${user.isApproved ? 'activated' : 'deactivated'} successfully`, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const { deleteImageByUrl } = require('../utils/deleteImage');

// @desc    Delete user (Admin only)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUserByAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user._id.toString() === req.user.id || user._id.toString() === req.user._id?.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own admin account' });
    }

    // Protection rule: Super Admins cannot be deleted
    if (user.role === 'admin') {
      const isTargetSuperAdmin = !user.adminPermissions || user.adminPermissions.length === 0 || user.adminPermissions.includes('super_admin');
      if (isTargetSuperAdmin) {
        return res.status(403).json({ message: 'Super Admin accounts are protected and cannot be deleted' });
      }

      // Requester must be a Super Admin
      const isRequesterSuperAdmin = req.user.role === 'admin' && (!req.user.adminPermissions || req.user.adminPermissions.length === 0 || req.user.adminPermissions.includes('super_admin'));
      if (!isRequesterSuperAdmin) {
        return res.status(403).json({ message: 'Only Super Admins can delete admin accounts' });
      }
    }

    if (user.profileImage) {
      await deleteImageByUrl(user.profileImage);
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new Teacher account (Admin only)
// @route   POST /api/admin/create-teacher
// @access  Private/Admin
const createTeacherByAdmin = async (req, res) => {
  try {
    const { name, email, password, phoneNumber, rollNumber, address, institute, paymentType, paymentAmount } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password || 'password123', salt);

    const teacher = await User.create({
      name,
      email,
      password: hashedPassword,
      rawPassword: password || 'teacher123',
      role: 'teacher',
      phoneNumber: phoneNumber || '',
      rollNumber: rollNumber || 'TEACHER-' + Math.floor(1000 + Math.random() * 9000),
      isApproved: true,
      address: address || '',
      institute: institute || '',
      paymentType: paymentType || 'None',
      paymentAmount: paymentAmount ? Number(paymentAmount) : 0
    });

    res.status(201).json({ message: 'Teacher account created successfully', teacher });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new Student account (Admin only)
// @route   POST /api/admin/create-student
// @access  Private/Admin
const createStudentByAdmin = async (req, res) => {
  try {
    const {
      name, email, password, phoneNumber, college, district,
      preferredUniversity, rollNumber, courseId, courseIds, paymentAmount,
      guardianPhone, whatsappNumber, academicCategory
    } = req.body;

    if (!name || !email || !guardianPhone || !whatsappNumber) {
      return res.status(400).json({ message: 'Name, Email, Guardian Phone Number, and WhatsApp Number are required' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password || 'password123', salt);

    const generatedRoll = rollNumber || 'STD-' + Math.floor(10000 + Math.random() * 90000);

    // Support multiple courseIds array or single courseId fallback
    let finalCourseIds = [];
    if (Array.isArray(courseIds) && courseIds.length > 0) {
      finalCourseIds = courseIds.map(c => String(typeof c === 'object' && c ? c._id : c)).filter(Boolean);
    } else if (courseId) {
      finalCourseIds = [String(courseId)];
    }

    const student = await User.create({
      name,
      email,
      password: hashedPassword,
      rawPassword: password || 'password123',
      role: 'student',
      phoneNumber: phoneNumber || '',
      college: college || '',
      district: district || '',
      preferredUniversity: preferredUniversity || '',
      rollNumber: generatedRoll,
      academicCategory: academicCategory || 'SSC/HSC',
      guardianPhone: guardianPhone || '',
      whatsappNumber: whatsappNumber || '',
      isApproved: true,
      enrolledCourses: finalCourseIds
    });

    // Create an enrollment record for each selected course
    if (finalCourseIds.length > 0) {
      try {
        await Enrollment.collection.dropIndex('rollNumber_1');
      } catch (e) {
        // Ignore if index is already dropped
      }

      const perCoursePayment = paymentAmount && Number(paymentAmount) > 0 
        ? Math.round((Number(paymentAmount) / finalCourseIds.length) * 100) / 100 
        : 0;

      for (let i = 0; i < finalCourseIds.length; i++) {
        const cId = finalCourseIds[i];
        await Enrollment.create({
          student: student._id,
          name: student.name,
          email: student.email,
          phoneNumber: student.phoneNumber || student.guardianPhone || 'N/A',
          rollNumber: generatedRoll,
          course: cId,
          paymentDetails: {
            paymentMethod: 'Admin Enrolled',
            transactionId: 'ADMIN-' + Date.now() + '-' + i,
            amount: perCoursePayment,
            status: 'Completed'
          }
        });
      }
    }

    const populatedStudent = await User.findById(student._id).populate('enrolledCourses');
    res.status(201).json({ message: 'Student account created successfully', student: populatedStudent });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new Admin account (Super Admin only)
// @route   POST /api/admin/create-admin
// @access  Private/Admin
const createAdminBySuperadmin = async (req, res) => {
  try {
    // Only super admins can create other admins
    const isSuperAdmin = req.user.role === 'admin' && (!req.user.adminPermissions || req.user.adminPermissions.length === 0 || req.user.adminPermissions.includes('super_admin'));
    if (!isSuperAdmin) {
      return res.status(403).json({ message: 'Forbidden: Only Super Admins can create new admins' });
    }

    const { name, email, password, phoneNumber, adminPermissions } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and Email are required' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password || 'admin123', salt);

    const generatedRoll = 'ADM-' + Math.floor(1000 + Math.random() * 9000);

    const admin = await User.create({
      name,
      email,
      password: hashedPassword,
      rawPassword: password || 'admin123',
      role: 'admin',
      phoneNumber: phoneNumber || '',
      rollNumber: generatedRoll,
      isApproved: true,
      adminPermissions: adminPermissions || []
    });

    res.status(201).json({ message: 'Admin account created successfully', admin });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new Coordinator account (Admin only)
// @route   POST /api/admin/create-coordinator
// @access  Private/Admin
const createCoordinatorByAdmin = async (req, res) => {
  try {
    const { name, email, password, phoneNumber } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and Email are required' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password || 'coord123', salt);

    const generatedRoll = 'CORD-' + Math.floor(1000 + Math.random() * 9000);

    const coordinator = await User.create({
      name,
      email,
      password: hashedPassword,
      rawPassword: password || 'coord123',
      role: 'coordinator',
      phoneNumber: phoneNumber || '',
      rollNumber: generatedRoll,
      isApproved: true
    });

    res.status(201).json({ message: 'Coordinator account created successfully', coordinator });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStats,
  getAllUsers,
  updateUserRole,
  getAllEnrollments,
  getPendingApprovals,
  approveUser,
  updateUserByAdmin,
  toggleUserStatus,
  deleteUserByAdmin,
  createTeacherByAdmin,
  createStudentByAdmin,
  createAdminBySuperadmin,
  createCoordinatorByAdmin
};
