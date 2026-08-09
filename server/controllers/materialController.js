const StudyMaterial = require('../models/StudyMaterial');
const Batch = require('../models/Batch');
const { createNotification } = require('../utils/createNotification');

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
    let batchObj = null;
    if (batch) {
      batchObj = await Batch.findById(batch).populate('students', '_id');
      if (batchObj && batchObj.course && !targetCourseId) {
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

      if (batchObj && batchObj.students && batchObj.students.length > 0) {
        await createNotification({
          recipients: batchObj.students.map(s => s._id),
          title: 'New Study Material 📚',
          message: `New resources published for ${batchObj.name}: ${topic || 'Lecture Materials'} (Lecture #${lectureNumber}).`,
          type: 'study_material',
          linkTab: 'materials',
          relatedId: inserted[0]._id
        });
      }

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

    if (batchObj && batchObj.students && batchObj.students.length > 0) {
      await createNotification({
        recipients: batchObj.students.map(s => s._id),
        title: 'New Study Material 📚',
        message: `New resource published for ${batchObj.name}: ${topic || title || 'Lecture Material'} (Lecture #${lectureNumber}).`,
        type: 'study_material',
        linkTab: 'materials',
        relatedId: material._id
      });
    }

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const { deleteImageByUrl } = require('../utils/deleteImage');

// Helper to check if a user is authorized to manage a material
const canUserManageMaterial = async (user, material) => {
  if (user.role === 'admin' || user.role === 'coordinator') return true;
  if (material.uploadedBy && material.uploadedBy.toString() === user._id.toString()) return true;

  if (material.batch) {
    const batchObj = await Batch.findById(material.batch);
    if (batchObj) {
      const uId = user._id.toString();
      const isTeacherAssigned = (batchObj.teacher && batchObj.teacher.toString() === uId) ||
                                (Array.isArray(batchObj.teachers) && batchObj.teachers.some(t => (t._id || t).toString() === uId));
      if (isTeacherAssigned) return true;
    }
  }
  return false;
};

// @desc    Delete study material
// @route   DELETE /api/materials/:id
// @access  Private/Teacher/Admin
const deleteMaterial = async (req, res) => {
  try {
    const material = await StudyMaterial.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ message: 'Study material not found' });
    }

    const isAuthorized = await canUserManageMaterial(req.user, material);
    if (!isAuthorized) {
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

    const isAuthorized = await canUserManageMaterial(req.user, material);
    if (!isAuthorized) {
      return res.status(403).json({ message: 'Not authorized to update this study material' });
    }

    if (title && title.trim()) material.title = title.trim();
    if (topic !== undefined) material.topic = topic.trim();
    if (category) material.category = category;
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
