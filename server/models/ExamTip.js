const mongoose = require('mongoose');

const examTipSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ['ielts', 'admission'],
    required: [true, 'Category is required (ielts or admission)']
  },
  university: {
    type: String,
    default: '',
    trim: true
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  moduleType: {
    type: String,
    enum: ['all', 'listening', 'reading', 'writing', 'speaking', 'general', 'math', 'english', 'analytical'],
    default: 'all'
  },
  points: [{
    type: String,
    required: true,
    trim: true
  }],
  tags: [{
    type: String,
    trim: true
  }],
  order: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ExamTip', examTipSchema);
