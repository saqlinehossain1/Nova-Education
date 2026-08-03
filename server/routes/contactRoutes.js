const express = require('express');
const router = express.Router();

// POST /api/contact/submit
// Receives contact form submissions from users or visitors
router.post('/submit', async (req, res) => {
  try {
    const { name, email, phone, category, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required.' });
    }

    const ticketId = 'NOVA-TKT-' + Math.floor(100000 + Math.random() * 900000);
    const createdAt = new Date().toISOString();

    console.log(`[Contact Query Received] Ticket: ${ticketId} | From: ${name} (${email}) | Category: ${category || 'General'}`);

    return res.status(200).json({
      success: true,
      message: 'Support query received successfully. Our coordinator will get back to you shortly.',
      ticketId,
      createdAt
    });
  } catch (error) {
    console.error('Contact Form Submission Error:', error);
    return res.status(500).json({ message: 'Server error processing support query. Please try again.' });
  }
});

module.exports = router;
