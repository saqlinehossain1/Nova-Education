const Lead = require('../models/Lead');

/**
 * POST /api/leads
 * Relays lead data to the Google Apps Script Web App ONLY upon completed test submission.
 * Skips sending to Google Sheets if a lead with the same email or phone already exists.
 */
const relayLead = async (req, res) => {
  try {
    const payload = req.body;

    if (!payload || !payload.name || !payload.email) {
      return res.status(400).json({ success: false, message: 'name and email are required.' });
    }

    const cleanEmail = String(payload.email || '').trim().toLowerCase();
    const cleanPhone = String(payload.phone || '').trim();

    // Check if this student email or phone already submitted and was recorded
    const duplicateQuery = [];
    if (cleanEmail) duplicateQuery.push({ email: cleanEmail });
    if (cleanPhone && cleanPhone.length > 5) duplicateQuery.push({ phone: cleanPhone });

    if (duplicateQuery.length > 0) {
      const existingLead = await Lead.findOne({ $or: duplicateQuery });
      if (existingLead) {
        console.log(`[leadController] Student (${cleanEmail} / ${cleanPhone}) already recorded previously. Allowed to take test, but skipped Google Sheet duplicate.`);
        return res.json({
          success: true,
          duplicate: true,
          message: 'Student already registered in spreadsheet. Skipped duplicate row.'
        });
      }
    }

    const scriptUrl = process.env.GOOGLE_SHEET_WEB_APP_URL ||
      'https://script.google.com/macros/s/AKfycbxBUZsn1_OLl6yns68Lt22GloVbrrlEN6YKDtVvG603bLJG_X8UbajFiDrGRHjWT75prw/exec';

    const enrichedPayload = {
      action: 'create',
      leadId: `LEAD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' }),
      name: payload.name || '',
      email: cleanEmail,
      phone: cleanPhone || '',
      testType: payload.testType || payload.testTitle || 'Diagnostic Test',
      testTitle: payload.testTitle || payload.testType || 'Diagnostic Test',
      status: payload.status || 'Test completed',
      score: payload.score || '-',
      recommendation: payload.recommendation || '-',
      source: 'Nova Education Web App'
    };

    console.log(`[leadController] Recording NEW completed test lead to Google Sheets:`, enrichedPayload.name, enrichedPayload.email, enrichedPayload.score);

    // Save in DB so subsequent tests with same email/phone are deduplicated
    const newLead = await Lead.create({
      name: enrichedPayload.name,
      email: enrichedPayload.email,
      phone: enrichedPayload.phone,
      testType: enrichedPayload.testType,
      testTitle: enrichedPayload.testTitle,
      score: enrichedPayload.score,
      recommendation: enrichedPayload.recommendation,
      status: enrichedPayload.status,
      syncedToGoogleSheet: true
    });

    if (!scriptUrl || scriptUrl.includes('YOUR_DEPLOYMENT_ID')) {
      console.warn('[leadController] GOOGLE_SHEET_WEB_APP_URL not set.');
      return res.json({ success: true, lead: newLead, note: 'Saved in DB, Google Sheet URL not set' });
    }

    const response = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(enrichedPayload),
      redirect: 'follow'
    });

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    return res.json({ success: true, duplicate: false, lead: newLead, sheetResponse: data });
  } catch (error) {
    console.error('[leadController] Lead relay error:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { relayLead };
