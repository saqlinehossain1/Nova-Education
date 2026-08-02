const Announcement = require('../models/Announcement');
const Batch = require('../models/Batch');

// @desc    Get announcements (role-filtered)
// @route   GET /api/announcements
// @access  Private
const getAnnouncements = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') {
      const studentBatches = await Batch.find({ students: req.user._id }).select('_id');
      const batchIds = studentBatches.map(b => b._id);

      query = {
        targetRole: { $in: ['all', 'student'] },
        $or: [
          { batch: { $exists: false } },
          { batch: null },
          { batch: { $in: batchIds } }
        ]
      };
    } else if (req.user.role === 'teacher') {
      const teacherBatches = await Batch.find({ teacher: req.user._id }).select('_id');
      const teacherBatchIds = teacherBatches.map(b => b._id);

      query = {
        $or: [
          { targetRole: { $in: ['all', 'teacher'] } },
          { postedBy: req.user._id },
          { batch: { $in: teacherBatchIds } }
        ]
      };
    }

    const announcements = await Announcement.find(query)
      .populate('postedBy', 'name role')
      .populate('batch', 'name')
      .sort({ createdAt: -1 });

    res.json(announcements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Post announcement (Admin / Teacher)
// @route   POST /api/announcements
// @access  Private/Teacher/Admin
const createAnnouncement = async (req, res) => {
  try {
    const { title, content, targetRole, batch } = req.body;

    let finalTargetRole = targetRole || 'all';
    let finalBatch = batch || undefined;

    if (req.user.role === 'teacher') {
      if (!batch) {
        return res.status(400).json({ message: 'Teachers must select one of their assigned batches to post an announcement.' });
      }
      const assignedBatch = await Batch.findOne({ _id: batch, teacher: req.user._id });
      if (!assignedBatch) {
        return res.status(403).json({ message: 'You can only post announcements to batches assigned to you.' });
      }
      finalTargetRole = 'student';
      finalBatch = batch;
    }

    const announcement = await Announcement.create({
      title,
      content,
      targetRole: finalTargetRole,
      batch: finalBatch,
      postedBy: req.user._id
    });

    const populated = await Announcement.findById(announcement._id)
      .populate('postedBy', 'name role')
      .populate('batch', 'name');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAnnouncements,
  createAnnouncement
};
