const mongoose = require('mongoose');

const sessionLogSchema = new mongoose.Schema({
  batch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lectureNumber: {
    type: Number,
    required: true
  },
  topic: {
    type: String,
    default: ''
  },
  startTime: {
    type: Date,
    required: true,
    default: Date.now
  },
  endTime: {
    type: Date
  },
  durationMinutes: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['Live', 'Completed', 'Cancelled'],
    default: 'Live'
  },
  liveClassUrl: {
    type: String,
    default: ''
  },
  dayOfWeek: {
    type: String
  },
  scheduledTime: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('SessionLog', sessionLogSchema);
