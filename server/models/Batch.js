const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  students: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  schedule: {
    type: String,
    default: 'Sat / Mon / Wed @ 8:00 PM'
  },
  liveClassUrl: {
    type: String,
    default: 'https://zoom.us/j/novaeducationlive'
  },
  currentLectureNumber: {
    type: Number,
    default: 1
  },
  currentLectureTopic: {
    type: String,
    default: ''
  },
  classStatus: {
    type: String,
    enum: ['Scheduled', 'Live', 'Completed'],
    default: 'Scheduled'
  },
  lastConductedLecture: {
    type: Number,
    default: 0
  },
  activeSessionStartTime: {
    type: Date
  },
  currentSessionLog: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SessionLog'
  },
  completedLectures: [{
    lectureNumber: Number,
    topic: String,
    startTime: Date,
    endedAt: Date,
    date: Date,
    durationMinutes: Number,
    sessionLog: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SessionLog'
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  totalClasses: {
    type: Number,
    default: 24
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Batch', batchSchema);
