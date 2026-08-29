const mongoose = require('mongoose');

const testAttemptSchema = new mongoose.Schema({
  ipAddress: {
    type: String,
    required: true,
    index: true
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    index: true
  },
  testTitle: {
    type: String,
    required: true
  },
  testKind: {
    type: String,
    enum: ['admission', 'ielts', 'legacy'],
    default: 'legacy',
    index: true
  },
  attemptedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('TestAttempt', testAttemptSchema);
