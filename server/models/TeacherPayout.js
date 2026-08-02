const mongoose = require('mongoose');

const teacherPayoutSchema = new mongoose.Schema({
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  batch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch',
    required: true
  },
  totalClasses: {
    type: Number,
    required: true,
    default: 12
  },
  amount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['Pending Verification', 'Approved', 'Paid'],
    default: 'Pending Verification'
  },
  paidAt: {
    type: Date
  },
  adminNotes: {
    type: String,
    default: 'Class sessions verified by Nova Administration.'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('TeacherPayout', teacherPayoutSchema);
