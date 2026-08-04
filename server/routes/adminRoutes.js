const express = require('express');
const router = express.Router();
const { 
  getStats, getAllUsers, updateUserRole, getAllEnrollments, getPendingApprovals, approveUser,
  updateUserByAdmin, toggleUserStatus, deleteUserByAdmin, createTeacherByAdmin, createStudentByAdmin, createAdminBySuperadmin,
  createCoordinatorByAdmin
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('admin', 'coordinator')); // Restricted to admins & coordinators

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUserByAdmin);
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.delete('/users/:id', deleteUserByAdmin);
router.post('/create-teacher', createTeacherByAdmin);
router.post('/create-student', createStudentByAdmin);
router.post('/create-admin', createAdminBySuperadmin);
router.post('/create-coordinator', createCoordinatorByAdmin);
router.get('/enrollments', getAllEnrollments);
router.get('/pending-approvals', getPendingApprovals);
router.put('/users/:id/approve', approveUser);

module.exports = router;
