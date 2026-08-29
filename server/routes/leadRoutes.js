const express = require('express');
const router = express.Router();
const { relayLead } = require('../controllers/leadController');

// POST /api/leads  — relay free-test lead data to Google Sheets
router.post('/', relayLead);

module.exports = router;
