const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');
const Music = require('../models/Music');
const Video = require('../models/Video');
const Blog = require('../models/Blog');
const { authenticate, requireRole } = require('../middleware/auth');

// GET /api/admin/admins - List all admins (super_admin only)
router.get('/admins', authenticate, requireRole('super_admin'), async (req, res, next) => {
  try {
    const admins = await Admin.find().sort({ createdAt: -1 });
    res.json({ success: true, data: admins });
  } catch (error) {
    next(error);
  }
});

// POST /api/admin/admins - Create new admin (super_admin only)
router.post('/admins', authenticate, requireRole('super_admin'), async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const exists = await Admin.findOne({ email });
    if (exists) return res.status(400).json({ error: 'Email already in use.' });

    const admin = await Admin.create({ name, email, password, role: role || 'admin' });
    res.status(201).json({ success: true, message: 'Admin created!', data: admin });
  } catch (error) {
    next(error);
  }
});

// PUT /api/admin/admins/:id - Update admin
router.put('/admins/:id', authenticate, requireRole('super_admin'), async (req, res, next) => {
  try {
    const { name, role, isActive } = req.body;
    const admin = await Admin.findByIdAndUpdate(
      req.params.id,
      { ...(name && { name }), ...(role && { role }), ...(isActive !== undefined && { isActive }) },
      { new: true }
    );
    if (!admin) return res.status(404).json({ error: 'Admin not found.' });
    res.json({ success: true, data: admin });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/admin/admins/:id
router.delete('/admins/:id', authenticate, requireRole('super_admin'), async (req, res, next) => {
  try {
    if (req.params.id === req.admin._id.toString()) {
      return res.status(400).json({ error: 'Cannot delete your own account.' });
    }
    await Admin.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Admin deleted.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
