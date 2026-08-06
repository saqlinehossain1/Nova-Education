const express = require('express');
const router = express.Router();
const { getStudentByRollNumber, verifyStudentForParent } = require('../controllers/parentController');

router.post('/verify', verifyStudentForParent);
router.get('/student/:rollNumber', getStudentByRollNumber);

module.exports = router;

