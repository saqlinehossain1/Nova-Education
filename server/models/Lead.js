const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  email: { type: String, lowercase: true, trim: true, index: true },
  phone: { type: String, trim: true, index: true },
  testType: { type: String, default: '' },
  testTitle: { type: String, default: '' },
  score: { type: String, default: '' },
  recommendation: { type: String, default: '' },
  status: { type: String, default: 'Test completed' },
  syncedToGoogleSheet: { type: Boolean, default: false },
  submittedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

module.exports = mongoose.model('Lead', leadSchema);
