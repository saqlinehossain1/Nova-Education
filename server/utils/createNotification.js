const Notification = require('../models/Notification');

/**
 * Helper to generate in-app notifications
 * @param {Object} options
 * @param {Array<string>|string} options.recipients - Target user ID or array of user IDs
 * @param {string} options.title - Short title of notification
 * @param {string} options.message - Detailed body text
 * @param {string} [options.type] - 'batch_assignment' | 'study_material' | 'announcement' | 'complaint_status' | 'general'
 * @param {string} [options.linkTab] - Destination tab ID in dashboard ('batches', 'materials', 'announcements', 'complaints')
 * @param {string} [options.relatedId] - Related Mongoose ObjectId
 */
const createNotification = async ({ recipients, title, message, type = 'general', linkTab = 'overview', relatedId = null }) => {
  try {
    if (!recipients) return;

    const rawList = Array.isArray(recipients) ? recipients : [recipients];
    const uniqueIds = Array.from(new Set(rawList.map(id => {
      if (!id) return null;
      return typeof id === 'object' && id._id ? String(id._id) : String(id);
    }).filter(Boolean)));

    if (uniqueIds.length === 0) return;

    const notificationDocs = uniqueIds.map(userId => ({
      recipient: userId,
      title,
      message,
      type,
      linkTab,
      relatedId: relatedId || undefined
    }));

    await Notification.insertMany(notificationDocs);
  } catch (err) {
    console.error('Error creating notification records:', err.message);
  }
};

module.exports = { createNotification };
