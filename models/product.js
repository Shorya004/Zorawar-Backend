const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:    { type: String, required: true },
  rating:  { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  images:  [String]
}, { timestamps: true });

const VariantSchema = new mongoose.Schema({
  metal:    { type: String, enum: ['Rose Gold', 'Yellow Gold', 'White Gold', 'Silver', 'Platinum'] },
  size:     String,
  stock:    { type: Number, default: 0 },
  sku:      String
});

const ProductSchema = new mongoose.Schema({
  name:          { type: String, required: [true, 'Product name required'], trim: true },
  slug: { type: String, sparse: true },
  description:   { type: String, required: true },
  shortDesc:     { type: String },
  category:      { type: String, required: true, enum: ['Rings', 'Necklaces', 'Earrings', 'Bangles', 'Bracelets', 'Pendants', 'Sets'] },
  subCategory:   String,
  price:         { type: Number, required: true, min: 0 },
  originalPrice: { type: Number },
  discountPct:   { type: Number, default: 0 },
  images:        [{ url: String, alt: String }],
  emoji:         { type: String, default: '💍' },
  badge:         { type: String, enum: ['New', 'Bestseller', 'Sale', 'Exclusive', 'Luxury', ''] },
  variants:      [VariantSchema],
  stock:         { type: Number, default: 0 },
  sku:           { type: String, unique: true, sparse: true },
  material:      String,
  goldKarat:     { type: String, enum: ['14K', '18K', '22K', '24K', ''] },
  gemstone:      String,
  weight:        String,
  certification: String,
  isFeatured:    { type: Boolean, default: false },
  isActive:      { type: Boolean, default: true },
  tags:          [String],
  reviews:       [ReviewSchema],
  rating:        { type: Number, default: 0 },
  numReviews:    { type: Number, default: 0 },
  sold:          { type: Number, default: 0 }
}, { timestamps: true });

// ── AUTO SLUG ─────────────────────────────────────
ProductSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  if (this.originalPrice && this.price) {
    this.discountPct = Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  next();
});

// ── UPDATE RATING ─────────────────────────────────
ProductSchema.methods.updateRating = function() {
  if (this.reviews.length === 0) {
    this.rating = 0;
    this.numReviews = 0;
    return;
  }
  const total = this.reviews.reduce((acc, r) => acc + r.rating, 0);
  this.rating = (total / this.reviews.length).toFixed(1);
  this.numReviews = this.reviews.length;
};

module.exports = mongoose.model('Product', ProductSchema);