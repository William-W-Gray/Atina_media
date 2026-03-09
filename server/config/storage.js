const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

// Local storage for temp files
const uploadDir = path.join(__dirname, '../uploads/temp');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer disk storage (temp before cloud upload)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

// File type filters
const imageFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  if (extname && mimetype) return cb(null, true);
  cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
};

const audioFilter = (req, file, cb) => {
  const allowedTypes = /mp3|wav|flac|aac|ogg|m4a/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  if (extname || file.mimetype.startsWith('audio/')) return cb(null, true);
  cb(new Error('Only audio files are allowed (mp3, wav, flac, aac, ogg, m4a)'));
};

const videoFilter = (req, file, cb) => {
  const allowedTypes = /mp4|mov|avi|mkv|webm/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  if (extname || file.mimetype.startsWith('video/')) return cb(null, true);
  cb(new Error('Only video files are allowed (mp4, mov, avi, mkv, webm)'));
};

// Multer upload instances
const uploadImage = multer({
  storage,
  limits: { fileSize: (parseInt(process.env.MAX_IMAGE_SIZE_MB) || 10) * 1024 * 1024 },
  fileFilter: imageFilter
});

const uploadAudio = multer({
  storage,
  limits: { fileSize: (parseInt(process.env.MAX_MUSIC_SIZE_MB) || 50) * 1024 * 1024 },
  fileFilter: audioFilter
});

const uploadVideo = multer({
  storage,
  limits: { fileSize: (parseInt(process.env.MAX_VIDEO_SIZE_MB) || 500) * 1024 * 1024 },
  fileFilter: videoFilter
});

const uploadMixed = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }
});

// Upload to Cloudinary
async function uploadToCloudinary(filePath, options = {}) {
  const result = await cloudinary.uploader.upload(filePath, {
    resource_type: options.resourceType || 'auto',
    folder: options.folder || 'media-platform',
    ...options
  });
  
  // Clean up temp file
  fs.unlink(filePath, () => {});
  
  return {
    publicId: result.public_id,
    url: result.secure_url,
    format: result.format,
    duration: result.duration,
    width: result.width,
    height: result.height,
    bytes: result.bytes
  };
}

// Delete from Cloudinary
async function deleteFromCloudinary(publicId, resourceType = 'auto') {
  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType
  });
  return result;
}

module.exports = {
  cloudinary,
  uploadImage,
  uploadAudio,
  uploadVideo,
  uploadMixed,
  uploadToCloudinary,
  deleteFromCloudinary
};
