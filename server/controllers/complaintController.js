const Complaint = require('../models/Complaint');
const Batch = require('../models/Batch');
const User = require('../models/User');
const { deleteImageByUrl } = require('../utils/deleteImage');
const { createNotification } = require('../utils/createNotification');

// @desc    Create a new complaint (Student)
// @route   POST /api/complaints
// @access  Private (Student)
const createComplaint = async (req, res) => {
  try {
    const { category, title, description, proofImage, externalLink } = req.body;

    if (!title || !title.trim() || !description || !description.trim()) {
      return res.status(400).json({ message: 'Please provide both a title and a detailed description for the complaint.' });
    }

    const complaint = await Complaint.create({
      student: req.user._id,
      category: category || 'Platform Feedback',
      title: title.trim(),
      description: description.trim(),
      proofImage: proofImage || '',
      externalLink: externalLink || '',
      status: 'Pending'
    });

    const populated = await Complaint.findById(complaint._id).populate('student', 'name email phoneNumber rollNumber academicCategory enrolledCourses');

    // Notify Admins ONLY (excluding Coordinators) of new complaint
    const adminUsers = await User.find({ role: 'admin' }).select('_id');
    if (adminUsers.length > 0) {
      await createNotification({
        recipients: adminUsers.map(u => u._id),
        title: 'New Student Complaint ⚠️',
        message: `${req.user.name} filed a complaint: "${title.trim()}".`,
        type: 'complaint_status',
        linkTab: 'complaints',
        relatedId: complaint._id
      });
    }

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current student's complaints
// @route   GET /api/complaints/my-complaints
// @access  Private (Student)
const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ student: req.user._id })
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all complaints for Admin / Coordinator with batch info
// @route   GET /api/complaints/admin
// @access  Private (Admin / Coordinator)
const getAllComplaintsAdmin = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate('student', 'name email phoneNumber rollNumber academicCategory enrolledCourses profileImage')
      .sort({ createdAt: -1 });

    // Fetch all batches to associate student batch details
    const batches = await Batch.find().populate('course', 'title');

    const enrichedComplaints = complaints.map(c => {
      const cObj = c.toObject();
      if (cObj.student && cObj.student._id) {
        const studentIdStr = String(cObj.student._id);
        const studentBatch = batches.find(b => (b.students || []).some(s => String(s._id || s) === studentIdStr));
        if (studentBatch) {
          cObj.studentBatch = {
            _id: studentBatch._id,
            name: studentBatch.name,
            courseTitle: studentBatch.course?.title || 'Academic Program'
          };
        }
      }
      return cObj;
    });

    res.json(enrichedComplaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update complaint status (Admin / Coordinator)
// @route   PUT /api/complaints/:id/status
// @access  Private (Admin / Coordinator)
const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Under Investigation', 'Resolved'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value provided.' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    complaint.status = status;
    await complaint.save();

    await createNotification({
      recipients: complaint.student,
      title: 'Complaint Status Updated 📋',
      message: `Your complaint "${complaint.title}" status has been updated to "${status}".`,
      type: 'complaint_status',
      linkTab: 'complaints',
      relatedId: complaint._id
    });

    const updated = await Complaint.findById(complaint._id).populate('student', 'name email phoneNumber rollNumber academicCategory enrolledCourses profileImage');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a complaint (Admin / Coordinator)
// @route   DELETE /api/complaints/:id
// @access  Private (Admin / Coordinator)
const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    if (complaint.proofImage) {
      await deleteImageByUrl(complaint.proofImage);
    }

    await complaint.deleteOne();
    res.json({ message: 'Complaint permanently deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Withdraw a pending complaint (Student)
// @route   DELETE /api/complaints/my-complaints/:id
// @access  Private (Student)
const withdrawComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    if (complaint.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to withdraw this complaint.' });
    }

    if (complaint.status !== 'Pending') {
      return res.status(400).json({ message: 'Only pending complaints can be withdrawn.' });
    }

    if (complaint.proofImage) {
      await deleteImageByUrl(complaint.proofImage);
    }

    await complaint.deleteOne();
    res.json({ message: 'Complaint successfully withdrawn and deleted.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
  getAllComplaintsAdmin,
  updateComplaintStatus,
  deleteComplaint,
  withdrawComplaint
};
