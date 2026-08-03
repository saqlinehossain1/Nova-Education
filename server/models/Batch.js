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
  teachers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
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

// Pre-save hook: Ensure backward compatibility between `teacher` (singular) and `teachers` (plural array)
batchSchema.pre('save', function (next) {
  if (Array.isArray(this.teachers) && this.teachers.length > 0) {
    // If teachers array exists, ensure primary teacher is set to teachers[0] if missing or not in teachers
    if (!this.teacher || !this.teachers.some(t => t.toString() === this.teacher.toString())) {
      this.teacher = this.teachers[0];
    }
  } else if (this.teacher) {
    // If single teacher is set but teachers array is empty, populate array
    this.teachers = [this.teacher];
  }
  next();
});

module.exports = mongoose.model('Batch', batchSchema);

