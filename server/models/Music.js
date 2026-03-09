const mongoose = require('mongoose');

const musicSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  artist: {
    type: String,
    required: [true, 'Artist is required'],
    trim: true,
    maxlength: [200, 'Artist name cannot exceed 200 characters']
  },
  album: {
    type: String,
    trim: true,
    default: 'Single'
  },
  genre: [{
    type: String,
    trim: true
  }],
  description: {
    type: String,
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  // Audio file info
  audioFile: {
    url: { type: String, required: true },
    publicId: { type: String },
    format: { type: String },
    duration: { type: Number }, // in seconds
    fileSize: { type: Number },
    storageProvider: {
      type: String,
      enum: ['cloudinary', 'supabase', 'cloudflare_r2', 'local'],
      default: 'cloudinary'
    }
  },
  // Cover art
  coverImage: {
    url: { type: String, default: null },
    publicId: { type: String, default: null }
  },
  // Metadata
  releaseYear: {
    type: Number,
    min: 1900,
    max: new Date().getFullYear() + 1
  },
  tags: [{ type: String, trim: true }],
  isPublished: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  allowDownload: {
    type: Boolean,
    default: true
  },
  downloadCount: {
    type: Number,
    default: 0
  },
  playCount: {
    type: Number,
    default: 0
  },
  slug: {
    type: String,
    unique: true,
    sparse: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: true
  }
}, {
  timestamps: true
});

// Indexes
musicSchema.index({ title: 'text', artist: 'text', tags: 'text' });
musicSchema.index({ isPublished: 1, createdAt: -1 });
musicSchema.index({ genre: 1 });
musicSchema.index({ isFeatured: 1 });

module.exports = mongoose.model('Music', musicSchema);
