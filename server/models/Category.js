const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    type: { type: String, enum: ['image', 'video'], required: true },
    title: { type: String, default: '', maxlength: 100 },
  },
  { _id: true, timestamps: true }
);

mediaSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.publicId;
    return ret;
  },
});

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    about: { type: String, default: '', trim: true, maxlength: 300 },
    cover: { type: String, default: '' },
    coverPublicId: { type: String, default: '' },
    media: { type: [mediaSchema], default: [] },
  },
  { timestamps: true }
);

categorySchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.coverPublicId;
    return ret;
  },
});

module.exports = mongoose.model('Category', categorySchema);
