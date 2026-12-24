const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'storage');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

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

function removeUpload(fileUrl) {
  if (!fileUrl) return;
  fs.rm(path.join(UPLOAD_DIR, path.basename(fileUrl)), { force: true }, () => {});
}

module.exports = { upload, removeUpload, UPLOAD_DIR };
