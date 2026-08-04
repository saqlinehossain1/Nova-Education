const StudyMaterial = require('../models/StudyMaterial');
const Batch = require('../models/Batch');

// @desc    Get study materials & recorded videos
// @route   GET /api/materials
// @access  Private
const getMaterials = async (req, res) => {
  try {
    const materials = await StudyMaterial.find({})
      .populate('uploadedBy', 'name role email profileImage')
      .populate({
        path: 'batch',
        select: 'name schedule teacher totalClasses course',
        populate: { path: 'course', select: 'title lecturesCount' }
      })
      .populate('course', 'title price lecturesCount')
      .sort({ lectureNumber: 1, createdAt: -1 });

    res.json(materials);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload study material or recorded video link (supports single or multi-link upload)
// @route   POST /api/materials
// @access  Private/Teacher/Admin
const createMaterial = async (req, res) => {
  try {
    const { batch, course, lectureNumber, topic, items } = req.body;

    let targetCourseId = course;
    if (batch && !targetCourseId) {
      const batchObj = await Batch.findById(batch);
      if (batchObj && batchObj.course) {
        targetCourseId = batchObj.course;
      }
    }

    // Handle multi-link upload for a lecture
    if (items && Array.isArray(items) && items.length > 0) {
      const docsToInsert = items
        .filter(it => it.title && it.url)
        .map(it => ({
          title: it.title.trim(),
          topic: (topic || '').trim(),
          lectureNumber: Number(lectureNumber) || 1,
          category: it.category || 'PDF Worksheet',
          url: it.url.trim(),
          batch: batch || undefined,
          course: targetCourseId || undefined,
          uploadedBy: req.user._id
        }));

      if (docsToInsert.length === 0) {
        return res.status(400).json({ message: 'Please provide at least one valid resource title & URL' });
      }

      const inserted = await StudyMaterial.insertMany(docsToInsert);
      return res.status(201).json({ message: `${inserted.length} study resources published for Lecture #${lectureNumber}!`, inserted });
    }

    // Single item fallback
    const { title, category, url } = req.body;
    const material = await StudyMaterial.create({
      title: title ? title.trim() : 'Lecture Resource',
      topic: (topic || '').trim(),
      lectureNumber: Number(lectureNumber) || 1,
      category: category || 'PDF Worksheet',
      url: url ? url.trim() : '#',
      batch: batch || undefined,
      course: targetCourseId || undefined,
      uploadedBy: req.user._id
    });

    const populated = await StudyMaterial.findById(material._id)
      .populate('uploadedBy', 'name role email profileImage')
      .populate({
        path: 'batch',
        select: 'name schedule teacher totalClasses course',
        populate: { path: 'course', select: 'title lecturesCount' }
      })
      .populate('course', 'title price lecturesCount');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const { deleteImageByUrl } = require('../utils/deleteImage');

// @desc    Delete study material
// @route   DELETE /api/materials/:id
// @access  Private/Teacher/Admin
const deleteMaterial = async (req, res) => {
  try {
    const material = await StudyMaterial.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ message: 'Study material not found' });
    }

    // Only allow admin, coordinator, or the teacher who uploaded it to delete
    if (req.user.role !== 'admin' && req.user.role !== 'coordinator' && material.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this study material' });
    }

    if (material.url) {
      await deleteImageByUrl(material.url);
    }

    await material.deleteOne();
    res.json({ message: 'Study material deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update study material (title, topic, category, url, lectureNumber)
// @route   PUT /api/materials/:id
// @access  Private/Teacher/Admin
const updateMaterial = async (req, res) => {
  try {
    const { title, topic, category, url, lectureNumber } = req.body;
    const material = await StudyMaterial.findById(req.params.id);
    
    if (!material) {
      return res.status(404).json({ message: 'Study material not found' });
    }

    // Authorization check
    if (req.user.role !== 'admin' && req.user.role !== 'coordinator' && material.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this study material' });
    }

    if (url && url.trim() !== material.url) {
      await deleteImageByUrl(material.url);
      material.url = url.trim();
    }
    if (lectureNumber) material.lectureNumber = Number(lectureNumber);

    await material.save();

    const populated = await StudyMaterial.findById(material._id)
      .populate('uploadedBy', 'name role email profileImage')
      .populate({
        path: 'batch',
        select: 'name schedule teacher totalClasses course',
        populate: { path: 'course', select: 'title lecturesCount' }
      })
      .populate('course', 'title price lecturesCount');

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial
};
