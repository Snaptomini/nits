const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'storage');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const TEMP_DIR = path.join(os.tmpdir(), 'decor-website-uploads');
const CLOUDINARY_FOLDER = process.env.CLOUDINARY_FOLDER || 'decor-website';

fs.mkdirSync(TEMP_DIR, { recursive: true });

function configureCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !apiKey || !apiSecret) return false;

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
  return true;
}

const CLOUDINARY_ENABLED = configureCloudinary();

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
    destination: TEMP_DIR,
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
  const target = path.isAbsolute(filePathOrUrl)
    ? filePathOrUrl
    : path.join(TEMP_DIR, path.basename(filePathOrUrl));
  fs.rm(target, { force: true }, () => {});
  fs.rm(path.join(UPLOAD_DIR, path.basename(filePathOrUrl)), { force: true }, () => {});
}

async function storeFile(file) {
  const type = file.mimetype.split('/')[0]; // 'image' | 'video'

  try {
    if (!configureCloudinary()) {
      const err = new Error(
        'Cloudinary configured nahi hai. CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, aur CLOUDINARY_API_SECRET set karo.'
      );
      err.status = 500;
      throw err;
    }

    const result = await cloudinary.uploader.upload(file.path, {
      folder: CLOUDINARY_FOLDER,
      resource_type: type === 'video' ? 'video' : 'image',
      timeout: 120000,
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
  if (publicId && configureCloudinary()) {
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
    fs.rm(path.join(UPLOAD_DIR, path.basename(url)), { force: true }, () => {});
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
