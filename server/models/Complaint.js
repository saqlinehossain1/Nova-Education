const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    enum: ['Against Instructor', 'UI/UX Bug', 'Platform Feedback', 'Course Content', 'Other'],
    default: 'Platform Feedback'
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  proofImage: {
    type: String,
    default: ''
  },
  externalLink: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Pending', 'Under Investigation', 'Resolved'],
    default: 'Pending'
  }
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
