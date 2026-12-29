require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const connectDB = require('./config/db');
const { UPLOAD_DIR, CLOUDINARY_ENABLED } = require('./middleware/upload');
const authRoutes = require('./routes/auth');
const categoryRoutes = require('./routes/categories');

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_PASSWORD) {
  console.error('ADMIN_PASSWORD set karo (.env file me ya env variable me)');
  process.exit(1);
}

if (!MONGODB_URI) {
  console.error('MONGODB_URI set karo (.env file me ya env variable me)');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(UPLOAD_DIR));

app.get('/api/health', (_req, res) =>
  res.json({ ok: true, storage: CLOUDINARY_ENABLED ? 'cloudinary' : 'unconfigured' })
);
app.use('/api', authRoutes);
app.use('/api/categories', categoryRoutes);

const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    return res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  res.status(err.status || 400).json({ error: err.message || 'Kuch galat hua' });
});

connectDB(MONGODB_URI)
  .then(() => {
    console.log(
      CLOUDINARY_ENABLED
        ? 'Media storage: Cloudinary enabled'
        : 'Media storage: ERROR - CLOUDINARY_* env vars missing (uploads will fail until set)'
    );
    app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
