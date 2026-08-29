const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, default: 0 },
  discountPercent: { type: Number, default: 0, min: 0, max: 100 },
  duration: { type: String, default: '15 Mins' },
  lecturesCount: { type: Number, default: 0 },
  mockTestsCount: { type: Number, default: 0 },
  materialsCount: { type: Number, default: 0 },
  syllabus: [{ type: String }],
  features: [{ type: String }],
  image: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  // Course Segment Category
  segment: {
    type: String,
    enum: ['Academics', 'Private University Admission', 'Language Training'],
    default: 'Academics'
  },

  // Teacher Attendance Qualification Threshold (Minutes)
  teacherAttendanceThresholdMinutes: {
    type: Number,
    default: 90,
    min: 1
  },

  // Editable Details Sections
  overview: { type: String, default: '' },
  whoShouldJoin: [{ type: String }],

  // Evaluation Test Module Fields
  isTestModule: { type: Boolean, default: false },
  cooldownDays: { type: Number, default: 10 },
  timeLimitMinutes: { type: Number, default: 15 },
  passThresholdPercent: { type: Number, default: 50 },
  listeningAudioUrl: { type: String, default: '' },
  readingPassage: { type: String, default: '' },
  speakingPrompt: { type: String, default: '' },
  testQuestions: [{
    section: {
      type: String,
      enum: ['listening', 'reading', 'writing', 'speaking', 'general'],
      default: 'general'
    },
    questionType: {
      type: String,
      enum: ['mcq', 'true_false', 'fill_in_the_blank', 'direct_question', 'list_of_headings', 'writing', 'speaking'],
      default: 'mcq'
    },
    question: { type: String },
    options: [{ type: String }],
    correctIndex: { type: Number, default: 0 },
    correctAnswerText: { type: String, default: '' },
    explanation: { type: String, default: '' },
    maxMarks: { type: Number, default: 1 }
  }],


  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Course', courseSchema);
