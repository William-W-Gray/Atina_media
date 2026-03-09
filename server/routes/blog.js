const express = require('express');
const router = express.Router();
const slugify = require('slugify');
const Blog = require('../models/Blog');
const { authenticate } = require('../middleware/auth');
const { uploadImage, uploadToCloudinary, deleteFromCloudinary } = require('../config/storage');

// ─── PUBLIC ROUTES ─────────────────────────────────────────────────────────────

// GET /api/blog
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 10, category, search, featured } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const filter = { isPublished: true };
    if (category) filter.category = category;
    if (featured === 'true') filter.isFeatured = true;
    if (search) filter.$text = { $search: search };

    const [posts, total] = await Promise.all([
      Blog.find(filter).select('-content -__v')
        .sort(search ? { score: { $meta: 'textScore' } } : { publishedAt: -1 })
        .skip(skip).limit(parseInt(limit))
        .populate('author', 'name avatar'),
      Blog.countDocuments(filter)
    ]);

    res.json({ success: true, data: posts, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) {
    next(error);
  }
});

// GET /api/blog/categories
router.get('/categories/list', async (req, res, next) => {
  try {
    const categories = await Blog.distinct('category', { isPublished: true });
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
});

// GET /api/blog/:slug
router.get('/:slug', async (req, res, next) => {
  try {
    const post = await Blog.findOne({ slug: req.params.slug, isPublished: true })
      .populate('author', 'name avatar');
    if (!post) return res.status(404).json({ error: 'Post not found.' });

    await Blog.findByIdAndUpdate(post._id, { $inc: { viewCount: 1 } });
    res.json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
});

// ─── ADMIN ROUTES ──────────────────────────────────────────────────────────────

// GET /api/blog/admin/all
router.get('/admin/all', authenticate, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, published, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const filter = {};
    if (published !== undefined) filter.isPublished = published === 'true';
    if (search) filter.$text = { $search: search };

    const [posts, total] = await Promise.all([
      Blog.find(filter).select('-content').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit))
        .populate('author', 'name email'),
      Blog.countDocuments(filter)
    ]);

    res.json({ success: true, data: posts, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) {
    next(error);
  }
});

// GET /api/blog/admin/:id - Get single post for editing (includes full content)
router.get('/admin/:id', authenticate, async (req, res, next) => {
  try {
    const post = await Blog.findById(req.params.id).populate('author', 'name email avatar');
    if (!post) return res.status(404).json({ error: 'Post not found.' });
    res.json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
});

// POST /api/blog/admin
router.post('/admin', authenticate, (req, res, next) => {
  const upload = uploadImage.single('coverImage');
  upload(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });

    try {
      const { title, excerpt, content, contentType, category, tags, isPublished, isFeatured, metaTitle, metaDescription } = req.body;

      if (!title || !content || !category) {
        return res.status(400).json({ error: 'Title, content, and category are required.' });
      }

      // Generate unique slug
      const baseSlug = slugify(title, { lower: true, strict: true });
      let slug = baseSlug;
      let counter = 1;
      while (await Blog.findOne({ slug })) slug = `${baseSlug}-${counter++}`;

      let coverImageData = { url: null, publicId: null, alt: '' };
      if (req.file) {
        const result = await uploadToCloudinary(req.file.path, { resourceType: 'image', folder: 'media-platform/blog' });
        coverImageData = { url: result.url, publicId: result.publicId, alt: title };
      }

      const post = await Blog.create({
        title, slug, excerpt, content,
        contentType: contentType || 'html',
        category,
        tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())) : [],
        coverImage: coverImageData,
        isPublished: isPublished === 'true',
        isFeatured: isFeatured === 'true',
        metaTitle: metaTitle || title,
        metaDescription: metaDescription || excerpt,
        author: req.admin._id
      });

      res.status(201).json({ success: true, message: 'Blog post created!', data: post });
    } catch (error) {
      next(error);
    }
  });
});

// PUT /api/blog/admin/:id
router.put('/admin/:id', authenticate, (req, res, next) => {
  const upload = uploadImage.single('coverImage');
  upload(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });

    try {
      const { title, excerpt, content, contentType, category, tags, isPublished, isFeatured, metaTitle, metaDescription } = req.body;
      const updateData = {};

      if (title !== undefined) updateData.title = title;
      if (excerpt !== undefined) updateData.excerpt = excerpt;
      if (content !== undefined) updateData.content = content;
      if (contentType !== undefined) updateData.contentType = contentType;
      if (category !== undefined) updateData.category = category;
      if (tags !== undefined) updateData.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());
      if (isPublished !== undefined) updateData.isPublished = isPublished === true || isPublished === 'true';
      if (isFeatured !== undefined) updateData.isFeatured = isFeatured === true || isFeatured === 'true';
      if (metaTitle !== undefined) updateData.metaTitle = metaTitle;
      if (metaDescription !== undefined) updateData.metaDescription = metaDescription;

      if (req.file) {
        const post = await Blog.findById(req.params.id);
        if (post?.coverImage?.publicId) {
          try { await deleteFromCloudinary(post.coverImage.publicId, 'image'); } catch (e) {}
        }
        const result = await uploadToCloudinary(req.file.path, { resourceType: 'image', folder: 'media-platform/blog' });
        updateData.coverImage = { url: result.url, publicId: result.publicId, alt: title || '' };
      }

      const post = await Blog.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
      if (!post) return res.status(404).json({ error: 'Post not found.' });

      res.json({ success: true, message: 'Blog post updated!', data: post });
    } catch (error) {
      next(error);
    }
  });
});

// DELETE /api/blog/admin/:id
router.delete('/admin/:id', authenticate, async (req, res, next) => {
  try {
    const post = await Blog.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found.' });

    if (post.coverImage?.publicId) {
      try { await deleteFromCloudinary(post.coverImage.publicId, 'image'); } catch (e) {}
    }

    await post.deleteOne();
    res.json({ success: true, message: 'Post deleted.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
