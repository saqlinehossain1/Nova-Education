const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  section: {
    type: String,
    enum: ['general', 'listening', 'reading', 'writing', 'speaking'],
    default: 'general'
  },
  questionType: {
    type: String,
    enum: ['mcq', 'true_false', 'fill_in_the_blank', 'direct_question', 'list_of_headings', 'writing', 'speaking'],
    default: 'mcq'
  },
  question: { type: String, required: true },
  options: [{ type: String }],
  correctIndex: { type: Number, default: 0 },
  correctAnswerText: { type: String, default: '' },
  explanation: { type: String, default: '' },
  maxMarks: { type: Number, default: 1, min: 1 }
}, { _id: true });

const recommendationSchema = new mongoose.Schema({
  minPercent: { type: Number, required: true, min: 0, max: 100 },
  maxPercent: { type: Number, required: true, min: 0, max: 100 },
  title: { type: String, required: true },
  details: { type: String, default: '' },
  courseTitleMatch: { type: String, default: '' },
  allowNoCourse: { type: Boolean, default: false }
}, { _id: false });

const freeTestSchema = new mongoose.Schema({
  kind: {
    type: String,
    enum: ['admission', 'ielts'],
    required: true,
    unique: true,
    index: true
  },
  slug: { type: String, enum: ['admission', 'ielts'], required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  details: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  cooldownDays: { type: Number, default: 10, min: 0 },
  timeLimitMinutes: { type: Number, default: 30, min: 1 },
  syllabus: [{ type: String }],
  features: [{ type: String }],
  questions: [questionSchema],
  listeningAudioUrl: { type: String, default: '' },
  readingPassage: { type: String, default: '' },
  speakingPrompt: { type: String, default: '' },
  recommendations: [recommendationSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('FreeTest', freeTestSchema);
