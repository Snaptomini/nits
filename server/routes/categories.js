const express = require('express');
const mongoose = require('mongoose');
const Category = require('../models/Category');
const { auth } = require('../middleware/auth');
const { upload, storeFile, deleteStoredFile, removeLocalFile } = require('../middleware/upload');

const router = express.Router();
const cleanText = (v, max) => String(v || '').trim().slice(0, max);

async function findCategory(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: 'Category nahi mili' });
  }
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ error: 'Category nahi mili' });
    req.cat = category;
    return next();
  } catch (err) {
    return next(err);
  }
}

router.get('/', async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ createdAt: 1 });
    return res.json(categories);
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', findCategory, (req, res) => res.json(req.cat));

router.post('/', auth, upload.single('cover'), async (req, res, next) => {
  try {
    const name = cleanText(req.body.name, 60);
    if (!name) {
      removeLocalFile(req.file?.filename);
      return res.status(400).json({ error: 'Naam likho' });
    }
    const stored = req.file ? await storeFile(req.file) : null;
    const category = await Category.create({
      name,
      about: cleanText(req.body.about, 300),
      cover: stored?.url || '',
      coverPublicId: stored?.publicId || '',
      media: [],
    });
    return res.status(201).json({ ok: true, category });
  } catch (err) {
    removeLocalFile(req.file?.filename);
    return next(err);
  }
});

router.put('/:id', auth, findCategory, upload.single('cover'), async (req, res, next) => {
  try {
    req.cat.name = cleanText(req.body.name, 60) || req.cat.name;
    req.cat.about = cleanText(req.body.about, 300);
    if (req.file) {
      const oldCover = req.cat.cover;
      const oldPublicId = req.cat.coverPublicId;
      const stored = await storeFile(req.file);
      req.cat.cover = stored.url;
      req.cat.coverPublicId = stored.publicId;
      await deleteStoredFile(oldCover, oldPublicId, 'image');
    }
    await req.cat.save();
    return res.json({ ok: true, category: req.cat });
  } catch (err) {
    removeLocalFile(req.file?.filename);
    return next(err);
  }
});

router.delete('/:id', auth, findCategory, async (req, res, next) => {
  try {
    const deletes = [deleteStoredFile(req.cat.cover, req.cat.coverPublicId, 'image')];
    req.cat.media.forEach((m) => deletes.push(deleteStoredFile(m.url, m.publicId, m.type)));
    await Promise.all(deletes);
    await req.cat.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/media', auth, findCategory, upload.array('files'), async (req, res, next) => {
  try {
    const files = req.files || [];
    const items = await Promise.all(
      files.map(async (f) => {
        const stored = await storeFile(f);
        return {
          url: stored.url,
          publicId: stored.publicId,
          type: stored.type,
          title: '',
        };
      })
    );
    req.cat.media.unshift(...items);
    await req.cat.save();
    return res.status(201).json({ ok: true, category: req.cat });
  } catch (err) {
    (req.files || []).forEach((f) => removeLocalFile(f.filename));
    return next(err);
  }
});

router.put('/:id/media/:mid', auth, findCategory, async (req, res, next) => {
  try {
    const item = req.cat.media.id(req.params.mid);
    if (!item) return res.sendStatus(404);
    item.title = cleanText(req.body?.title, 100);
    await req.cat.save();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id/media/:mid', auth, findCategory, async (req, res, next) => {
  try {
    const item = req.cat.media.id(req.params.mid);
    if (!item) return res.sendStatus(404);
    await deleteStoredFile(item.url, item.publicId, item.type);
    item.deleteOne();
    await req.cat.save();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
