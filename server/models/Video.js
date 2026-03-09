const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [5000, 'Description cannot exceed 5000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['music_video', 'documentary', 'tutorial', 'entertainment', 'news', 'sports', 'other'],
    default: 'other'
  },
  tags: [{ type: String, trim: true }],
  // Video file info
  videoFile: {
    url: { type: String, required: true },
    publicId: { type: String },
    format: { type: String },
    duration: { type: Number }, // in seconds
    width: { type: Number },
    height: { type: Number },
    fileSize: { type: Number },
    storageProvider: {
      type: String,
      enum: ['cloudinary', 'supabase', 'cloudflare_r2', 'local'],
      default: 'cloudinary'
    }
  },
  // Thumbnail
  thumbnail: {
    url: { type: String, default: null },
    publicId: { type: String, default: null }
  },
  // External embed (YouTube, Vimeo, etc.)
  externalEmbed: {
    platform: { type: String, enum: ['youtube', 'vimeo', 'dailymotion', null], default: null },
    embedId: { type: String, default: null },
    embedUrl: { type: String, default: null }
  },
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
    default: false
  },
  viewCount: {
    type: Number,
    default: 0
  },
  downloadCount: {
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

videoSchema.index({ title: 'text', description: 'text', tags: 'text' });
videoSchema.index({ isPublished: 1, createdAt: -1 });
videoSchema.index({ category: 1 });
videoSchema.index({ isFeatured: 1 });

module.exports = mongoose.model('Video', videoSchema);
