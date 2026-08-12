const mongoose = require('mongoose');

const teacherPayoutSchema = new mongoose.Schema({
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  batch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch'
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  payoutType: {
    type: String,
    enum: ['Per Class', 'Monthly'],
    default: 'Per Class'
  },
  lectureNumber: {
    type: Number
  },
  lectureTopic: {
    type: String
  },
  lectureDate: {
    type: Date
  },
  monthYear: {
    type: String
  },
  amount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['Issued', 'Paid'],
    default: 'Paid'
  },
  transactionId: {
    type: String
  },
  paidAt: {
    type: Date,
    default: Date.now
  },
  adminNotes: {
    type: String,
    default: 'Teacher payout issued by Nova Administration.'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('TeacherPayout', teacherPayoutSchema);
