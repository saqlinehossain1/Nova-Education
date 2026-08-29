const express = require('express');
const router = express.Router();
const { generateQuestionsWithAI, gradeTestWithAI, checkTestAttempt, consultWithAI } = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Route for Admin/Teacher to generate test questions using AI
router.post('/generate-questions', protect, authorize('teacher', 'admin', 'coordinator'), generateQuestionsWithAI);

// Route for Students/Candidates to check attempt status
router.get('/check-attempt', checkTestAttempt);

// Route for Students/Candidates to submit test for AI grading & broad writing evaluation
router.post('/grade-test', gradeTestWithAI);

// Route for Students/Visitors to consult with AI Academic Advisor Chatbot
router.post('/consultant', consultWithAI);

module.exports = router;


