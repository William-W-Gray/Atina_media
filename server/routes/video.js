const express = require('express');
const router = express.Router();
const slugify = require('slugify');
const Video = require('../models/Video');
const { authenticate } = require('../middleware/auth');
const { uploadVideo, uploadImage, uploadToCloudinary, deleteFromCloudinary } = require('../config/storage');

// ─── PUBLIC ROUTES ─────────────────────────────────────────────────────────────

// GET /api/videos
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, category, search, featured } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const filter = { isPublished: true };
    if (category) filter.category = category;
    if (featured === 'true') filter.isFeatured = true;
    if (search) filter.$text = { $search: search };

    const [videos, total] = await Promise.all([
      Video.find(filter).select('-__v').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit))
        .populate('uploadedBy', 'name'),
      Video.countDocuments(filter)
    ]);

    res.json({ success: true, data: videos, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) {
    next(error);
  }
});

// GET /api/videos/:id
router.get('/:id', async (req, res, next) => {
  try {
    const video = await Video.findOne({
      $or: [{ _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }, { slug: req.params.id }],
      isPublished: true
    }).populate('uploadedBy', 'name');

    if (!video) return res.status(404).json({ error: 'Video not found.' });
    await Video.findByIdAndUpdate(video._id, { $inc: { viewCount: 1 } });
    res.json({ success: true, data: video });
  } catch (error) {
    next(error);
  }
});

// POST /api/videos/:id/download
router.post('/:id/download', async (req, res, next) => {
  try {
    const video = await Video.findOne({ _id: req.params.id, isPublished: true });
    if (!video) return res.status(404).json({ error: 'Video not found.' });
    if (!video.allowDownload) return res.status(403).json({ error: 'Download not allowed.' });
    await Video.findByIdAndUpdate(video._id, { $inc: { downloadCount: 1 } });
    res.json({ success: true, downloadUrl: video.videoFile.url });
  } catch (error) {
    next(error);
  }
});

// ─── ADMIN ROUTES ──────────────────────────────────────────────────────────────

// GET /api/videos/admin/all
router.get('/admin/all', authenticate, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, published, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const filter = {};
    if (published !== undefined) filter.isPublished = published === 'true';
    if (search) filter.$text = { $search: search };

    const [videos, total] = await Promise.all([
      Video.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit))
        .populate('uploadedBy', 'name email'),
      Video.countDocuments(filter)
    ]);

    res.json({ success: true, data: videos, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) {
    next(error);
  }
});

// POST /api/videos/admin
router.post('/admin', authenticate, (req, res, next) => {
  const upload = uploadVideo.fields([
    { name: 'videoFile', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 }
  ]);

  upload(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });

    try {
      const { title, description, category, tags, isPublished, isFeatured, allowDownload, embedPlatform, embedId, embedUrl } = req.body;

      if (!title) return res.status(400).json({ error: 'Title is required.' });

      let videoFileData = null;
      let externalEmbed = { platform: null, embedId: null, embedUrl: null };

      if (req.files?.videoFile?.[0]) {
        const videoPath = req.files.videoFile[0].path;
        const result = await uploadToCloudinary(videoPath, {
          resourceType: 'video',
          folder: 'media-platform/videos'
        });
        videoFileData = {
          url: result.url,
          publicId: result.publicId,
          format: result.format,
          duration: result.duration,
          width: result.width,
          height: result.height,
          fileSize: result.bytes,
          storageProvider: 'cloudinary'
        };
      } else if (embedUrl || embedId) {
        externalEmbed = { platform: embedPlatform || 'youtube', embedId, embedUrl };
        videoFileData = { url: embedUrl || `https://www.youtube.com/watch?v=${embedId}`, storageProvider: 'local' };
      } else {
        return res.status(400).json({ error: 'Video file or embed URL is required.' });
      }

      let thumbnailData = { url: null, publicId: null };
      if (req.files?.thumbnail?.[0]) {
        const result = await uploadToCloudinary(req.files.thumbnail[0].path, { resourceType: 'image', folder: 'media-platform/thumbnails' });
        thumbnailData = { url: result.url, publicId: result.publicId };
      }

      const baseSlug = slugify(title, { lower: true, strict: true });
      let slug = baseSlug;
      let counter = 1;
      while (await Video.findOne({ slug })) slug = `${baseSlug}-${counter++}`;

      const video = await Video.create({
        title, description, category: category || 'other',
        tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())) : [],
        videoFile: videoFileData,
        thumbnail: thumbnailData,
        externalEmbed,
        isPublished: isPublished === 'true',
        isFeatured: isFeatured === 'true',
        allowDownload: allowDownload === 'true',
        slug,
        uploadedBy: req.admin._id
      });

      res.status(201).json({ success: true, message: 'Video created!', data: video });
    } catch (error) {
      next(error);
    }
  });
});

// PUT /api/videos/admin/:id
router.put('/admin/:id', authenticate, async (req, res, next) => {
  try {
    const { title, description, category, tags, isPublished, isFeatured, allowDownload } = req.body;
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (category !== undefined) updateData.category = category;
    if (tags !== undefined) updateData.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());
    if (isPublished !== undefined) updateData.isPublished = isPublished === true || isPublished === 'true';
    if (isFeatured !== undefined) updateData.isFeatured = isFeatured === true || isFeatured === 'true';
    if (allowDownload !== undefined) updateData.allowDownload = allowDownload === true || allowDownload === 'true';

    const video = await Video.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!video) return res.status(404).json({ error: 'Video not found.' });
    res.json({ success: true, message: 'Video updated!', data: video });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/videos/admin/:id
router.delete('/admin/:id', authenticate, async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ error: 'Video not found.' });

    if (video.videoFile?.publicId) {
      try { await deleteFromCloudinary(video.videoFile.publicId, 'video'); } catch (e) {}
    }
    if (video.thumbnail?.publicId) {
      try { await deleteFromCloudinary(video.thumbnail.publicId, 'image'); } catch (e) {}
    }

    await video.deleteOne();
    res.json({ success: true, message: 'Video deleted.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
