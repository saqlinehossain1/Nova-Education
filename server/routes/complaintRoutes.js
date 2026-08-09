const express = require('express');
const router = express.Router();
const {
  createComplaint,
  getMyComplaints,
  getAllComplaintsAdmin,
  updateComplaintStatus,
  deleteComplaint,
  withdrawComplaint
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, createComplaint);
router.get('/my-complaints', protect, getMyComplaints);
router.delete('/my-complaints/:id', protect, withdrawComplaint);
router.get('/admin', protect, authorize('admin'), getAllComplaintsAdmin);
router.put('/:id/status', protect, authorize('admin'), updateComplaintStatus);
router.delete('/:id', protect, authorize('admin'), deleteComplaint);

module.exports = router;
