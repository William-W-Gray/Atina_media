const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { uploadImage, uploadToCloudinary } = require('../config/storage');

// POST /api/upload/image - Upload image (for blog editor, etc.)
router.post('/image', authenticate, (req, res, next) => {
  const upload = uploadImage.single('image');
  upload(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: 'No image file provided.' });

    try {
      const result = await uploadToCloudinary(req.file.path, {
        resourceType: 'image',
        folder: 'media-platform/uploads'
      });

      res.json({
        success: true,
        url: result.url,
        publicId: result.publicId,
        width: result.width,
        height: result.height
      });
    } catch (error) {
      next(error);
    }
  });
});

module.exports = router;
