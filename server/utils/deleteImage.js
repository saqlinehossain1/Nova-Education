const path = require('path');
const fs = require('fs');
const cloudinary = require('../config/cloudinary');

/**
 * Utility to delete an image or file asset from Cloudinary or local ./uploads directory
 * @param {string} imageUrl - The full URL or relative path of the image/asset to delete
 */
const deleteImageByUrl = async (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== 'string' || imageUrl.trim() === '') {
    return;
  }

  try {
    const cleanUrl = imageUrl.trim();

    if (cleanUrl.includes('res.cloudinary.com')) {
      // Parse Cloudinary URL: e.g. https://res.cloudinary.com/cloudname/image/upload/v12345/folder/filename.jpg
      const urlWithoutQuery = cleanUrl.split('?')[0];
      const parts = urlWithoutQuery.split('/');
      const filenameWithExt = parts.pop();
      const filenameOnly = filenameWithExt.split('.')[0];

      // Find 'upload' segment index
      const uploadIndex = parts.indexOf('upload');
      let publicId = filenameOnly;

      if (uploadIndex !== -1 && parts.length > uploadIndex + 1) {
        // Skip version tag (e.g., v1720000000)
        const pathSegments = parts.slice(uploadIndex + 1).filter(seg => !/^v\d+$/.test(seg));
        if (pathSegments.length > 0) {
          publicId = `${pathSegments.join('/')}/${filenameOnly}`;
        }
      }

      // Try deleting as image first
      const resImg = await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
      if (resImg && resImg.result === 'not_found') {
        // Fallback for raw files or video files uploaded to Cloudinary
        await cloudinary.uploader.destroy(publicId, { resource_type: 'raw' }).catch(() => {});
        await cloudinary.uploader.destroy(publicId, { resource_type: 'video' }).catch(() => {});
      }
    } else if (cleanUrl.includes('/uploads/')) {
      // Delete from local ./uploads directory
      const filename = path.basename(cleanUrl.split('?')[0]);
      const filePath = path.join(__dirname, '../uploads', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  } catch (err) {
    console.warn('Asset deletion error for URL:', imageUrl, err.message);
  }
};

module.exports = { deleteImageByUrl };
