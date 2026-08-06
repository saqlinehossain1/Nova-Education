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
        $or: [
          { postedBy: req.user._id },
          {
            targetRole: { $in: ['all', 'student'] },
            $or: [
              { batch: { $exists: false } },
              { batch: null },
              { batch: { $in: batchIds } }
            ]
          }
        ]
      };
    } else if (req.user.role === 'teacher') {
      const teacherBatches = await Batch.find({ $or: [{ teacher: req.user._id }, { teachers: req.user._id }] }).select('_id');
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
      .populate('postedBy', 'name role profileImage')
      .populate('batch', 'name')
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
    const { title, content, targetRole, batch } = req.body;

    if (!title || !title.trim() || !content || !content.trim()) {
      return res.status(400).json({ message: 'Please provide both title and content for the announcement.' });
    }

    let finalTargetRole = targetRole || 'all';
    let finalBatch = batch || undefined;

    if (req.user.role === 'teacher') {
      if (!batch) {
        return res.status(400).json({ message: 'Teachers must select one of their assigned batches to post an announcement.' });
      }
      const assignedBatch = await Batch.findOne({ _id: batch, $or: [{ teacher: req.user._id }, { teachers: req.user._id }] });
      if (!assignedBatch) {
        return res.status(403).json({ message: 'You can only post announcements to batches assigned to you.' });
      }
      finalTargetRole = 'student';
      finalBatch = batch;
    }

    const announcement = await Announcement.create({
      title: title.trim(),
      content: content.trim(),
      targetRole: finalTargetRole,
      batch: finalBatch,
      postedBy: req.user._id
    });

    const populated = await Announcement.findById(announcement._id)
      .populate('postedBy', 'name role profileImage')
      .populate('batch', 'name');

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

    const { title, content, targetRole, batch } = req.body;

    if (title !== undefined) announcement.title = title.trim();
    if (content !== undefined) announcement.content = content.trim();
    if (targetRole !== undefined) announcement.targetRole = targetRole;
    if (batch !== undefined) announcement.batch = batch || null;

    await announcement.save();

    const populated = await Announcement.findById(announcement._id)
      .populate('postedBy', 'name role profileImage')
      .populate('batch', 'name');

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

