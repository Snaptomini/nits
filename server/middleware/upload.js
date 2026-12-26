const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'storage');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const CLOUDINARY_ENABLED = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
);
const CLOUDINARY_FOLDER = process.env.CLOUDINARY_FOLDER || 'decor-website';

if (CLOUDINARY_ENABLED) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
};

const randomId = () => crypto.randomBytes(8).toString('hex');

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => cb(null, randomId() + TYPES[file.mimetype]),
  }),
  fileFilter: (_req, file, cb) =>
    cb(
      TYPES[file.mimetype] ? null : new Error('Sirf JPG, PNG, WEBP, MP4, WEBM'),
      Boolean(TYPES[file.mimetype])
    ),
  limits: { fileSize: 100 * 1024 * 1024, files: 20 },
});

function removeLocalFile(filePathOrUrl) {
  if (!filePathOrUrl) return;
  fs.rm(path.join(UPLOAD_DIR, path.basename(filePathOrUrl)), { force: true }, () => {});
}

async function storeFile(file) {
  const type = file.mimetype.split('/')[0]; // 'image' | 'video'

  if (!CLOUDINARY_ENABLED) {
    return {
      url: '/uploads/' + file.filename,
      publicId: '',
      type,
    };
  }

  try {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: CLOUDINARY_FOLDER,
      resource_type: type === 'video' ? 'video' : 'image',
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
      type,
    };
  } finally {
    removeLocalFile(file.path);
  }
}

async function deleteStoredFile(url, publicId, type = 'image') {
  if (CLOUDINARY_ENABLED && publicId) {
    try {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: type === 'video' ? 'video' : 'image',
      });
    } catch (err) {
      console.error('Cloudinary delete failed:', err.message);
    }
    return;
  }

  if (url && !/^https?:\/\//i.test(url)) {
    removeLocalFile(url);
  }
}

module.exports = {
  upload,
  storeFile,
  deleteStoredFile,
  removeLocalFile,
  UPLOAD_DIR,
  CLOUDINARY_ENABLED,
};
