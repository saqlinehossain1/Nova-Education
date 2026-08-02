const express = require('express');
const router = express.Router();
const { getMaterials, createMaterial, updateMaterial, deleteMaterial } = require('../controllers/materialController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getMaterials)
  .post(protect, authorize('teacher', 'admin'), createMaterial);

router.route('/:id')
  .put(protect, authorize('teacher', 'admin'), updateMaterial)
  .delete(protect, authorize('teacher', 'admin'), deleteMaterial);

module.exports = router;
