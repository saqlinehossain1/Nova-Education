const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// Helper to generate JWT (expires in 24 hours for secure session management)
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '24h',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, phoneNumber, college, district, preferredUniversity, role, rollNumber, guardianPhone, whatsappNumber, academicCategory } = req.body;

    if (!name || !email || !password || !phoneNumber || !rollNumber || !guardianPhone || !whatsappNumber) {
      return res.status(400).json({ message: 'Please add all mandatory fields including Guardian Phone Number and WhatsApp Number' });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Default first user to admin
    const isFirstUser = (await User.countDocuments({})) === 0;
    const finalRole = isFirstUser ? 'admin' : (role || 'student');
    
    // Auto-approve teachers/admins. Students start as unapproved pending roll verification.
    const finalApproved = (finalRole === 'admin' || finalRole === 'teacher');

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      rawPassword: password,
      phoneNumber,
      college,
      district,
      preferredUniversity,
      role: finalRole,
      rollNumber,
      academicCategory: academicCategory || 'SSC/HSC',
      guardianPhone: guardianPhone || '',
      whatsappNumber: whatsappNumber || '',
      isApproved: finalApproved
    });

    if (user) {
      res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phoneNumber: user.phoneNumber,
        isApproved: user.isApproved,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user email
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      // Check account activation / approval status for students, teachers, and coordinators
      if (!user.isApproved && user.role !== 'admin') {
        return res.status(403).json({ 
          message: 'Your account is temporarily deactivated. Please wait for reactivation SMS or email.' 
        });
      }

      res.json({
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phoneNumber: user.phoneNumber,
        whatsappNumber: user.whatsappNumber,
        isApproved: user.isApproved,
        profileImage: user.profileImage,
        college: user.college,
        district: user.district,
        preferredUniversity: user.preferredUniversity,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('enrolledCourses');
    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const { deleteImageByUrl } = require('../utils/deleteImage');

// @desc    Update user profile details
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { name, email, phoneNumber, whatsappNumber, college, district, preferredUniversity, password, profileImage } = req.body;

    // Clean up old profile image from Cloudinary/local if being replaced or removed
    if (profileImage !== undefined && user.profileImage && profileImage !== user.profileImage) {
      await deleteImageByUrl(user.profileImage);
    }

    // Enforce role-based editing constraints: Only admin can change general info. Non-admins can ONLY change WhatsApp Number & Password.
    if (user.role === 'admin') {
      if (name) user.name = name;
      if (email && email.toLowerCase() !== user.email.toLowerCase()) {
        const emailExists = await User.findOne({ email: email.toLowerCase(), _id: { $ne: user._id } });
        if (emailExists) {
          return res.status(400).json({ message: 'Email address is already in use by another user' });
        }
        user.email = email.toLowerCase();
      }
      if (phoneNumber) user.phoneNumber = phoneNumber;
      if (whatsappNumber !== undefined) user.whatsappNumber = whatsappNumber;
      if (college) user.college = college;
      if (district) user.district = district;
      if (preferredUniversity) user.preferredUniversity = preferredUniversity;
      if (profileImage !== undefined) user.profileImage = profileImage;
    } else {
      // Non-admin users: CAN ONLY UPDATE whatsappNumber & password (and profileImage)
      if (whatsappNumber !== undefined) user.whatsappNumber = whatsappNumber;
      if (profileImage !== undefined) user.profileImage = profileImage;
    }

    // Hash password if updating
    if (password && password.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
      user.rawPassword = password;
    }

    const updatedUser = await user.save();
    
    // Populate enrolledCourses for the response
    const populatedUser = await User.findById(updatedUser._id).populate('enrolledCourses');

    res.json({
      _id: populatedUser.id,
      name: populatedUser.name,
      email: populatedUser.email,
      role: populatedUser.role,
      phoneNumber: populatedUser.phoneNumber,
      whatsappNumber: populatedUser.whatsappNumber,
      isApproved: populatedUser.isApproved,
      college: populatedUser.college,
      district: populatedUser.district,
      preferredUniversity: populatedUser.preferredUniversity,
      profileImage: populatedUser.profileImage,
      enrolledCourses: populatedUser.enrolledCourses,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during profile update' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
};
