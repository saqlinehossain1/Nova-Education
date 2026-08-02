const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cloudinary = require('../config/cloudinary');
const { protect } = require('../middleware/authMiddleware');

const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Ensure uploads folder exists locally
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// @desc    Upload an image (Cloudinary with local filesystem fallback)
// @route   POST /api/upload
// @access  Private
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file attached' });
    }

    // Attempt Cloudinary upload first if configured
    try {
      const fileBase64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      const result = await cloudinary.uploader.upload(fileBase64, {
        folder: 'nova_education'
      });

      if (result && result.secure_url) {
        return res.json({ url: result.secure_url });
      }
    } catch (cloudErr) {
      console.warn('Cloudinary upload fallback to local filesystem:', cloudErr.message);
    }

    // Fallback: Save to local uploads folder
    const ext = path.extname(req.file.originalname) || '.png';
    const filename = `course-img-${Date.now()}-${Math.floor(Math.random() * 10000)}${ext}`;
    const filePath = path.join(uploadsDir, filename);

    fs.writeFileSync(filePath, req.file.buffer);

    // Return relative url served by express.static('/uploads')
    res.json({ url: `/uploads/${filename}` });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Failed to upload image' });
  }
});

// @desc    Delete an image (Cloudinary or local uploads)
// @route   DELETE /api/upload
// @access  Private
router.delete('/', protect, async (req, res) => {
  try {
    const { imageUrl } = req.body;
    if (!imageUrl) {
      return res.status(400).json({ message: 'imageUrl is required' });
    }

    if (imageUrl.includes('res.cloudinary.com')) {
      // Delete from Cloudinary
      try {
        const parts = imageUrl.split('/');
        const filenameWithExt = parts.pop();
        const folderName = parts[parts.length - 1];
        const publicId = `${folderName}/${filenameWithExt.split('.')[0]}`;
        await cloudinary.uploader.destroy(publicId);
      } catch (cloudErr) {
        console.warn('Cloudinary image destroy warning:', cloudErr.message);
      }
    } else if (imageUrl.includes('/uploads/')) {
      // Delete from local ./uploads directory
      try {
        const filename = path.basename(imageUrl);
        const filePath = path.join(uploadsDir, filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (fsErr) {
        console.warn('Local file delete error:', fsErr.message);
      }
    }

    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({ message: 'Failed to delete image' });
  }
});

module.exports = router;
