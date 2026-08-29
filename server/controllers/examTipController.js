const ExamTip = require('../models/ExamTip');

// @desc    Get all exam tips (public, optionally filter by category or university)
// @route   GET /api/exam-tips
// @access  Public
const getExamTips = async (req, res) => {
  try {
    const { category, university, search } = req.query;
    const query = {};

    if (category) {
      query.category = category;
    }

    if (university) {
      query.university = new RegExp(university, 'i');
    }

    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { university: new RegExp(search, 'i') },
        { points: { $elemMatch: { $regex: search, $options: 'i' } } }
      ];
    }

    const tips = await ExamTip.find(query)
      .populate('createdBy', 'name role')
      .populate('updatedBy', 'name role')
      .sort({ order: 1, createdAt: -1 });

    res.json(tips);
  } catch (error) {
    console.error('Error fetching exam tips:', error);
    res.status(500).json({ message: error.message || 'Server error fetching exam tips' });
  }
};

// @desc    Create new exam tip
// @route   POST /api/exam-tips
// @access  Private (Admin & Coordinator only)
const createExamTip = async (req, res) => {
  try {
    const { category, university, title, moduleType, points, tags, order } = req.body;

    if (!category || !['ielts', 'admission'].includes(category)) {
      return res.status(400).json({ message: 'Valid category (ielts or admission) is required' });
    }

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Tip title is required' });
    }

    // Filter non-empty points
    const cleanPoints = Array.isArray(points)
      ? points.map(p => typeof p === 'string' ? p.trim() : '').filter(Boolean)
      : [];

    if (cleanPoints.length === 0) {
      return res.status(400).json({ message: 'Please provide at least one valid tip point' });
    }

    const cleanTags = Array.isArray(tags)
      ? tags.map(t => typeof t === 'string' ? t.trim() : '').filter(Boolean)
      : [];

    const examTip = await ExamTip.create({
      category,
      university: category === 'admission' ? (university || 'General Admission').trim() : '',
      title: title.trim(),
      moduleType: moduleType || 'all',
      points: cleanPoints,
      tags: cleanTags,
      order: Number(order) || 0,
      createdBy: req.user._id,
      updatedBy: req.user._id
    });

    const populated = await ExamTip.findById(examTip._id)
      .populate('createdBy', 'name role')
      .populate('updatedBy', 'name role');

    res.status(201).json(populated);
  } catch (error) {
    console.error('Error creating exam tip:', error);
    res.status(500).json({ message: error.message || 'Server error creating exam tip' });
  }
};

// @desc    Update an exam tip
// @route   PUT /api/exam-tips/:id
// @access  Private (Admin & Coordinator only)
const updateExamTip = async (req, res) => {
  try {
    const tip = await ExamTip.findById(req.params.id);

    if (!tip) {
      return res.status(404).json({ message: 'Exam tip not found' });
    }

    const { category, university, title, moduleType, points, tags, order } = req.body;

    if (category !== undefined) {
      if (!['ielts', 'admission'].includes(category)) {
        return res.status(400).json({ message: 'Invalid category' });
      }
      tip.category = category;
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: 'Title cannot be empty' });
      }
      tip.title = title.trim();
    }

    if (university !== undefined) {
      tip.university = tip.category === 'admission' ? university.trim() : '';
    }

    if (moduleType !== undefined) {
      tip.moduleType = moduleType;
    }

    if (points !== undefined) {
      const cleanPoints = Array.isArray(points)
        ? points.map(p => typeof p === 'string' ? p.trim() : '').filter(Boolean)
        : [];
      if (cleanPoints.length === 0) {
        return res.status(400).json({ message: 'At least one tip point is required' });
      }
      tip.points = cleanPoints;
    }

    if (tags !== undefined) {
      tip.tags = Array.isArray(tags)
        ? tags.map(t => typeof t === 'string' ? t.trim() : '').filter(Boolean)
        : [];
    }

    if (order !== undefined) {
      tip.order = Number(order) || 0;
    }

    tip.updatedBy = req.user._id;
    tip.updatedAt = Date.now();

    await tip.save();

    const populated = await ExamTip.findById(tip._id)
      .populate('createdBy', 'name role')
      .populate('updatedBy', 'name role');

    res.json(populated);
  } catch (error) {
    console.error('Error updating exam tip:', error);
    res.status(500).json({ message: error.message || 'Server error updating exam tip' });
  }
};

// @desc    Delete an exam tip
// @route   DELETE /api/exam-tips/:id
// @access  Private (Admin & Coordinator only)
const deleteExamTip = async (req, res) => {
  try {
    const tip = await ExamTip.findById(req.params.id);

    if (!tip) {
      return res.status(404).json({ message: 'Exam tip not found' });
    }

    await ExamTip.findByIdAndDelete(req.params.id);

    res.json({ message: 'Exam tip deleted successfully', _id: req.params.id });
  } catch (error) {
    console.error('Error deleting exam tip:', error);
    res.status(500).json({ message: error.message || 'Server error deleting exam tip' });
  }
};

module.exports = {
  getExamTips,
  createExamTip,
  updateExamTip,
  deleteExamTip
};
