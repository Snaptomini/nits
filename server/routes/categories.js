const express = require('express');
const mongoose = require('mongoose');
const Category = require('../models/Category');
const { auth } = require('../middleware/auth');
const { upload, removeUpload } = require('../middleware/upload');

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
      removeUpload(req.file?.filename);
      return res.status(400).json({ error: 'Naam likho' });
    }
    const category = await Category.create({
      name,
      about: cleanText(req.body.about, 300),
      cover: req.file ? '/uploads/' + req.file.filename : '',
      media: [],
    });
    return res.status(201).json({ ok: true, category });
  } catch (err) {
    removeUpload(req.file?.filename);
    return next(err);
  }
});

router.put('/:id', auth, findCategory, upload.single('cover'), async (req, res, next) => {
  try {
    req.cat.name = cleanText(req.body.name, 60) || req.cat.name;
    req.cat.about = cleanText(req.body.about, 300);
    if (req.file) {
      removeUpload(req.cat.cover);
      req.cat.cover = '/uploads/' + req.file.filename;
    }
    await req.cat.save();
    return res.json({ ok: true, category: req.cat });
  } catch (err) {
    removeUpload(req.file?.filename);
    return next(err);
  }
});

router.delete('/:id', auth, findCategory, async (req, res, next) => {
  try {
    removeUpload(req.cat.cover);
    req.cat.media.forEach((m) => removeUpload(m.url));
    await req.cat.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/media', auth, findCategory, upload.array('files'), async (req, res, next) => {
  try {
    const items = (req.files || []).map((f) => ({
      url: '/uploads/' + f.filename,
      type: f.mimetype.split('/')[0],
      title: '',
    }));
    req.cat.media.unshift(...items);
    await req.cat.save();
    return res.status(201).json({ ok: true, category: req.cat });
  } catch (err) {
    (req.files || []).forEach((f) => removeUpload(f.filename));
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
    removeUpload(item.url);
    item.deleteOne();
    await req.cat.save();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
