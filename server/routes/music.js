const express = require('express');
const router = express.Router();
const { body, query, param, validationResult } = require('express-validator');
const slugify = require('slugify');
const Music = require('../models/Music');
const { authenticate } = require('../middleware/auth');
const { uploadAudio, uploadImage, uploadToCloudinary } = require('../config/storage');
const { uploadToSupabaseStorage } = require('../config/supabase');
const path = require('path');
const fs = require('fs');

// ─── PUBLIC ROUTES ─────────────────────────────────────────────────────────────

// GET /api/music - Get all published music
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, genre, search, featured } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filter = { isPublished: true };
    if (genre) filter.genre = { $in: [genre] };
    if (featured === 'true') filter.isFeatured = true;
    if (search) {
      filter.$text = { $search: search };
    }

    const [music, total] = await Promise.all([
      Music.find(filter)
        .select('-__v')
        .sort(search ? { score: { $meta: 'textScore' } } : { createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('uploadedBy', 'name'),
      Music.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: music,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/music/:id - Get single track
router.get('/:id', async (req, res, next) => {
  try {
    const music = await Music.findOne({
      $or: [{ _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }, { slug: req.params.id }],
      isPublished: true
    }).populate('uploadedBy', 'name');

    if (!music) return res.status(404).json({ error: 'Track not found.' });

    // Increment play count
    await Music.findByIdAndUpdate(music._id, { $inc: { playCount: 1 } });

    res.json({ success: true, data: music });
  } catch (error) {
    next(error);
  }
});

// POST /api/music/:id/download - Track download
router.post('/:id/download', async (req, res, next) => {
  try {
    const music = await Music.findOne({ _id: req.params.id, isPublished: true });
    if (!music) return res.status(404).json({ error: 'Track not found.' });
    if (!music.allowDownload) return res.status(403).json({ error: 'Download not allowed for this track.' });

    await Music.findByIdAndUpdate(music._id, { $inc: { downloadCount: 1 } });
    res.json({ success: true, downloadUrl: music.audioFile.url });
  } catch (error) {
    next(error);
  }
});

// GET /api/music/genres/list - Get all genres
router.get('/genres/list', async (req, res, next) => {
  try {
    const genres = await Music.distinct('genre', { isPublished: true });
    res.json({ success: true, data: genres.filter(Boolean) });
  } catch (error) {
    next(error);
  }
});

// ─── ADMIN ROUTES ──────────────────────────────────────────────────────────────

// GET /api/music/admin/all - Get all music (admin)
router.get('/admin/all', authenticate, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, published, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const filter = {};
    if (published !== undefined) filter.isPublished = published === 'true';
    if (search) filter.$text = { $search: search };

    const [music, total] = await Promise.all([
      Music.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit))
        .populate('uploadedBy', 'name email'),
      Music.countDocuments(filter)
    ]);

    res.json({ success: true, data: music, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) {
    next(error);
  }
});

// POST /api/music/admin - Create music track (with file upload)
router.post('/admin', authenticate, (req, res, next) => {
  const upload = uploadAudio.fields([
    { name: 'audioFile', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 }
  ]);

  upload(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });

    try {
      const { title, artist, album, genre, description, releaseYear, tags, isPublished, isFeatured, allowDownload, externalAudioUrl } = req.body;

      if (!title || !artist) {
        return res.status(400).json({ error: 'Title and artist are required.' });
      }

      let audioFileData = null;

      // Handle audio file upload
      if (req.files?.audioFile?.[0]) {
        const audioPath = req.files.audioFile[0].path;
        const cloudResult = await uploadToCloudinary(audioPath, {
          resourceType: 'video', // Cloudinary uses 'video' for audio
          folder: 'media-platform/music'
        });
        audioFileData = {
          url: cloudResult.url,
          publicId: cloudResult.publicId,
          format: cloudResult.format,
          duration: cloudResult.duration,
          fileSize: cloudResult.bytes,
          storageProvider: 'cloudinary'
        };
      } else if (externalAudioUrl) {
        audioFileData = {
          url: externalAudioUrl,
          storageProvider: 'local'
        };
      } else {
        return res.status(400).json({ error: 'Audio file or external URL is required.' });
      }

      // Handle cover image
      let coverImageData = { url: null, publicId: null };
      if (req.files?.coverImage?.[0]) {
        const imgPath = req.files.coverImage[0].path;
        const imgResult = await uploadToCloudinary(imgPath, {
          resourceType: 'image',
          folder: 'media-platform/covers'
        });
        coverImageData = { url: imgResult.url, publicId: imgResult.publicId };
      }

      // Generate slug
      const baseSlug = slugify(title + '-' + artist, { lower: true, strict: true });
      let slug = baseSlug;
      let counter = 1;
      while (await Music.findOne({ slug })) {
        slug = `${baseSlug}-${counter++}`;
      }

      const music = await Music.create({
        title,
        artist,
        album: album || 'Single',
        genre: genre ? (Array.isArray(genre) ? genre : genre.split(',').map(g => g.trim())) : [],
        description,
        audioFile: audioFileData,
        coverImage: coverImageData,
        releaseYear: releaseYear ? parseInt(releaseYear) : null,
        tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())) : [],
        isPublished: isPublished === 'true',
        isFeatured: isFeatured === 'true',
        allowDownload: allowDownload !== 'false',
        slug,
        uploadedBy: req.admin._id
      });

      res.status(201).json({ success: true, message: 'Track created successfully!', data: music });
    } catch (error) {
      next(error);
    }
  });
});

// PUT /api/music/admin/:id - Update music
router.put('/admin/:id', authenticate, async (req, res, next) => {
  try {
    const { title, artist, album, genre, description, releaseYear, tags, isPublished, isFeatured, allowDownload } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (artist !== undefined) updateData.artist = artist;
    if (album !== undefined) updateData.album = album;
    if (genre !== undefined) updateData.genre = Array.isArray(genre) ? genre : genre.split(',').map(g => g.trim());
    if (description !== undefined) updateData.description = description;
    if (releaseYear !== undefined) updateData.releaseYear = parseInt(releaseYear);
    if (tags !== undefined) updateData.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());
    if (isPublished !== undefined) updateData.isPublished = isPublished === true || isPublished === 'true';
    if (isFeatured !== undefined) updateData.isFeatured = isFeatured === true || isFeatured === 'true';
    if (allowDownload !== undefined) updateData.allowDownload = allowDownload === true || allowDownload === 'true';

    const music = await Music.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!music) return res.status(404).json({ error: 'Track not found.' });

    res.json({ success: true, message: 'Track updated successfully!', data: music });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/music/admin/:id - Delete music
router.delete('/admin/:id', authenticate, async (req, res, next) => {
  try {
    const music = await Music.findById(req.params.id);
    if (!music) return res.status(404).json({ error: 'Track not found.' });

    // Delete files from storage
    if (music.audioFile?.publicId) {
      try {
        const { deleteFromCloudinary } = require('../config/storage');
        await deleteFromCloudinary(music.audioFile.publicId, 'video');
      } catch (e) { console.error('Failed to delete audio from Cloudinary:', e.message); }
    }
    if (music.coverImage?.publicId) {
      try {
        const { deleteFromCloudinary } = require('../config/storage');
        await deleteFromCloudinary(music.coverImage.publicId, 'image');
      } catch (e) { console.error('Failed to delete cover from Cloudinary:', e.message); }
    }

    await music.deleteOne();
    res.json({ success: true, message: 'Track deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
