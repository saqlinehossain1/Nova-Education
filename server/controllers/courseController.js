const Course = require('../models/Course');

// @desc    Get all courses
// @route   GET /api/courses
// @access  Public
const getCourses = async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { isActive: true };
    const courses = await Course.find(filter).sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get course by ID
// @route   GET /api/courses/:id
// @access  Public
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.id || req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.json(course);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create a course or test module
// @route   POST /api/courses
// @access  Private/Admin
const createCourse = async (req, res) => {
  try {
    const { title, description, price, discountPercent, duration, lecturesCount, mockTestsCount, materialsCount, syllabus, features, image, isTestModule, cooldownDays, timeLimitMinutes, passThresholdPercent, testQuestions, listeningAudioUrl, readingPassage, speakingPrompt, segment, overview, whoShouldJoin, teacherAttendanceThresholdMinutes } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    const course = await Course.create({
      title,
      description,
      price: price !== undefined ? Number(price) : 0,
      discountPercent: discountPercent !== undefined ? Math.max(0, Math.min(100, Number(discountPercent))) : 0,
      duration: duration || '15 Mins',
      lecturesCount: lecturesCount !== undefined ? Number(lecturesCount) : 0,
      mockTestsCount: mockTestsCount !== undefined ? Number(mockTestsCount) : 0,
      materialsCount: materialsCount !== undefined ? Number(materialsCount) : 0,
      teacherAttendanceThresholdMinutes: teacherAttendanceThresholdMinutes !== undefined ? Math.max(1, Number(teacherAttendanceThresholdMinutes)) : 90,
      syllabus: syllabus || [],
      features: features || [],
      overview: overview || '',
      whoShouldJoin: whoShouldJoin || [],
      image,
      segment: segment || 'Academics',
      isTestModule: isTestModule || false,
      cooldownDays: cooldownDays !== undefined ? Number(cooldownDays) : 10,
      timeLimitMinutes: timeLimitMinutes ? Number(timeLimitMinutes) : 15,
      passThresholdPercent: passThresholdPercent ? Number(passThresholdPercent) : 50,
      listeningAudioUrl: listeningAudioUrl || '',
      readingPassage: readingPassage || '',
      speakingPrompt: speakingPrompt || '',
      testQuestions: testQuestions || []
    });

    res.status(201).json(course);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const { deleteImageByUrl } = require('../utils/deleteImage');

// @desc    Update a course
// @route   PUT /api/courses/:id
// @access  Private/Admin or Teacher
const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // If course image is being updated/replaced, clean up the old image from Cloudinary/local
    if (req.body.image !== undefined && course.image && req.body.image !== course.image) {
      await deleteImageByUrl(course.image);
    }

    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedCourse);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
// @access  Private/Admin
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Clean up course image from Cloudinary/local
    if (course.image) {
      await deleteImageByUrl(course.image);
    }

    await course.deleteOne();

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting course' });
  }
};

// @desc    Submit Diagnostic Test Result
// @route   POST /api/courses/submit-test
// @access  Public
const submitTestResult = async (req, res) => {
  try {
    const { testTitle, candidateInfo, scoreCount, totalQuestions, percentage, passed } = req.body;
    
    const User = require('../models/User');
    if (candidateInfo && candidateInfo.email) {
      const user = await User.findOne({ email: candidateInfo.email });
      if (user) {
        user.notifications.push({
          message: `Completed Diagnostic Evaluation "${testTitle || 'IELTS Diagnostic'}": Score ${scoreCount}/${totalQuestions} (${percentage}%) - ${passed ? 'PASSED' : 'FOUNDATION RECOMMENDED'}`,
          createdAt: new Date()
        });

        let estimatedBand = 5.0;
        if (percentage >= 90) estimatedBand = 8.5;
        else if (percentage >= 80) estimatedBand = 7.5;
        else if (percentage >= 70) estimatedBand = 7.0;
        else if (percentage >= 60) estimatedBand = 6.5;
        else if (percentage >= 50) estimatedBand = 6.0;
        
        user.predictedIeltsBand = estimatedBand;
        await user.save();
      }
    }

    res.json({
      message: 'Test evaluation result logged successfully',
      scoreCount,
      totalQuestions,
      percentage,
      passed
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error logging test evaluation' });
  }
};

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  submitTestResult
};
