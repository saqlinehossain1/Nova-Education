const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  rawPassword: { type: String, default: 'password123' },
  role: { type: String, enum: ['student', 'teacher', 'admin', 'coordinator'], default: 'student' },
  phoneNumber: { type: String, required: true },
  college: { type: String },
  district: { type: String },
  preferredUniversity: { type: String },
  rollNumber: { type: String, required: true },
  academicCategory: { type: String, enum: ['SSC/HSC', 'O-Level/A-Level'], default: 'SSC/HSC' },
  guardianPhone: { type: String, default: '' },
  whatsappNumber: { type: String, default: '' },
  isApproved: { type: Boolean, default: false },
  profileImage: { type: String }, // User profile image URL
  enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  
  // Teacher-specific fields
  address: { type: String, default: '' },
  institute: { type: String, default: '' },
  paymentType: { type: String, enum: ['Monthly', 'Per Class', 'None'], default: 'None' },
  paymentAmount: { type: Number, default: 0 },
  
  // Student dashboard performance metrics
  attendanceScore: { type: Number, default: 100 },
  weeklyProgress: { type: Number, default: 0 },
  mockRanking: { type: Number, default: 0 },
  predictedIeltsBand: { type: Number, default: 0.0 },
  missedClassesCount: { type: Number, default: 0 },
  
  // CRM Mentorship follow-up data
  followUpStatus: { 
    type: String, 
    enum: ['No Action', 'Pending Follow-up', 'Contacted', 'Resolved'], 
    default: 'No Action' 
  },
  followUpNotes: { type: String, default: '' },
  
  // Student Study Planner tasks
  studyPlanner: [{
    week: { type: Number, required: true },
    task: { type: String, required: true },
    completed: { type: Boolean, default: false }
  }],
  
  // Writing Task AI/Teacher Evaluations
  writingSubmissions: [{
    taskTitle: { type: String, required: true },
    content: { type: String, required: true },
    taskType: { type: String, enum: ['Task 1', 'Task 2'], default: 'Task 1' },
    simulatedScore: { type: Number },
    simulatedFeedback: { type: String },
    teacherComments: { type: String, default: '' },
    submittedAt: { type: Date, default: Date.now }
  }],

  // Admin notifications log
  notifications: [{
    message: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  }],

  // Role-Based Access Control permissions (for admins)
  adminPermissions: [{ type: String }],

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);

