const mongoose = require('mongoose');
const Category = require('../models/Category');

const DEFAULT_CATEGORIES = [
  'Haldi',
  'Mehendi',
  'Sangeet',
  'Wedding Mandap',
  'Reception',
  'Birthday',
];

async function connectDB(uri) {
  await mongoose.connect(uri);
  console.log('MongoDB connected');

  const count = await Category.countDocuments();
  if (count === 0) {
    await Category.insertMany(
      DEFAULT_CATEGORIES.map((name) => ({ name, about: '', cover: '', media: [] }))
    );
    console.log('Default categories seeded');
  }
}

module.exports = connectDB;
