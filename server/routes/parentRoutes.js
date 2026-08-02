const express = require('express');
const router = express.Router();
const { getStudentByRollNumber } = require('../controllers/parentController');

router.get('/student/:rollNumber', getStudentByRollNumber);

module.exports = router;
