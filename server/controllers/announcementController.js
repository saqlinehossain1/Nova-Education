const Announcement = require('../models/Announcement');
const Batch = require('../models/Batch');
const User = require('../models/User');
const { createNotification } = require('../utils/createNotification');

// @desc    Get announcements (role-filtered)
// @route   GET /api/announcements
// @access  Private
const getAnnouncements = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') {
      const studentBatches = await Batch.find({ students: req.user._id }).select('_id course');
      const batchIds = studentBatches.map(b => b._id);
      const batchCourseIds = studentBatches.map(b => b.course).filter(Boolean);
      const userEnrolledIds = (req.user.enrolledCourses || []).map(c => typeof c === 'object' && c ? c._id : c).filter(Boolean);
      const allStudentCourseIds = [...userEnrolledIds, ...batchCourseIds];

      query = {
        $or: [
          { postedBy: req.user._id },
          {
            targetRole: { $in: ['all', 'student'] },
            $or: [
              { batch: null, course: null },
              { batch: { $exists: false }, course: { $exists: false } },
              { batch: { $in: batchIds } },
              { course: { $in: allStudentCourseIds } }
            ]
          }
        ]
      };
    } else if (req.user.role === 'teacher') {
      const teacherBatches = await Batch.find({ $or: [{ teacher: req.user._id }, { teachers: req.user._id }] }).select('_id course');
      const teacherBatchIds = teacherBatches.map(b => b._id);
      const teacherCourseIds = teacherBatches.map(b => b.course).filter(Boolean);

      query = {
        $or: [
          { postedBy: req.user._id },
          { targetRole: { $in: ['all', 'teacher'] } },
          { batch: { $in: teacherBatchIds } },
          { course: { $in: teacherCourseIds } }
        ]
      };
    }

    const announcements = await Announcement.find(query)
      .populate('postedBy', 'name role profileImage')
      .populate('batch', 'name')
      .populate('course', 'title')
      .sort({ createdAt: -1 });

    res.json(announcements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Post announcement (Admin / Teacher / Student)
// @route   POST /api/announcements
// @access  Private
const createAnnouncement = async (req, res) => {
  try {
    const { title, content, targetRole, batch, course } = req.body;

    if (req.user.role === 'student') {
      return res.status(403).json({ message: 'Students are only authorized to view announcements. Announcement posting is reserved for instructors and administrators.' });
    }

    if (!title || !title.trim() || !content || !content.trim()) {
      return res.status(400).json({ message: 'Please provide both title and content for the announcement.' });
    }

    let finalTargetRole = targetRole || 'all';
    let finalBatch = batch || undefined;
    let finalCourse = course || undefined;

    if (req.user.role === 'teacher') {
      if (!batch && !course) {
        return res.status(400).json({ message: 'Teachers must select one of their assigned batches or courses to post an announcement.' });
      }
      if (batch) {
        const assignedBatch = await Batch.findOne({ _id: batch, $or: [{ teacher: req.user._id }, { teachers: req.user._id }] });
        if (!assignedBatch) {
          return res.status(403).json({ message: 'You can only post announcements to batches assigned to you.' });
        }
        finalBatch = batch;
      }
      finalTargetRole = 'student';
    }

    const announcement = await Announcement.create({
      title: title.trim(),
      content: content.trim(),
      targetRole: finalTargetRole,
      batch: finalBatch,
      course: finalCourse,
      postedBy: req.user._id
    });

    const populated = await Announcement.findById(announcement._id)
      .populate('postedBy', 'name role profileImage')
      .populate('batch', 'name')
      .populate('course', 'title');

    // Notify target audience
    let recipientIds = [];
    if (finalBatch) {
      const bObj = await Batch.findById(finalBatch);
      if (bObj && bObj.students) recipientIds = bObj.students;
    } else if (finalTargetRole === 'student') {
      const students = await User.find({ role: 'student' }).select('_id');
      recipientIds = students.map(s => s._id);
    } else if (finalTargetRole === 'teacher') {
      const teachers = await User.find({ role: 'teacher' }).select('_id');
      recipientIds = teachers.map(t => t._id);
    } else {
      const allUsers = await User.find({ role: { $in: ['student', 'teacher'] } }).select('_id');
      recipientIds = allUsers.map(u => u._id);
    }

    // Exclude sender
    recipientIds = recipientIds.filter(id => String(id) !== String(req.user._id));

    if (recipientIds.length > 0) {
      await createNotification({
        recipients: recipientIds,
        title: 'New Announcement 📢',
        message: `${title.trim()}: ${content.trim().substring(0, 80)}...`,
        type: 'announcement',
        linkTab: 'announcements',
        relatedId: announcement._id
      });
    }

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update announcement (Admin can edit all; others can edit only their own)
// @route   PUT /api/announcements/:id
// @access  Private
const updateAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    const isOwner = announcement.postedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: 'Not authorized to edit this announcement. You can only edit announcements created by you.' });
    }

    const { title, content, targetRole, batch, course } = req.body;

    if (title !== undefined) announcement.title = title.trim();
    if (content !== undefined) announcement.content = content.trim();
    if (targetRole !== undefined) announcement.targetRole = targetRole;
    if (batch !== undefined) announcement.batch = batch || null;
    if (course !== undefined) announcement.course = course || null;

    await announcement.save();

    const populated = await Announcement.findById(announcement._id)
      .populate('postedBy', 'name role profileImage')
      .populate('batch', 'name')
      .populate('course', 'title');

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete announcement (Admin can delete all; others can delete only their own)
// @route   DELETE /api/announcements/:id
// @access  Private
const deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    const isOwner = announcement.postedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: 'Not authorized to delete this announcement. You can only delete announcements created by you.' });
    }

    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: 'Announcement deleted successfully', _id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement
};

