const express = require('express');
const router = express.Router();
const {
  getNotifications,
  markAllRead,
  markSingleRead,
  deleteNotification
} = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getNotifications);
router.put('/read-all', markAllRead);
router.put('/:id/read', markSingleRead);
router.delete('/:id', deleteNotification);

module.exports = router;
