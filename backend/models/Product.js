// backend/models/Product.js
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:        { type: String, required: [true, 'Product name is required'], trim: true },
  description: { type: String, default: '' },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Fruits','Vegetables','Dairy','Snacks','Beverages','Bakery','Household','Personal Care'],
  },
  subCategory: {
    type: String,
    default: '',
    trim: true,
  },
  price:           { type: Number, required: [true, 'Price is required'], min: 0 },
  discountedPrice: { type: Number, min: 0 },
  unit:            { type: String, default: '1 unit' },
  image:           { type: String, default: '' },
  images:          [{ type: String }],
  stock:           { type: Number, default: 0, min: 0 },
  rating:          { type: Number, default: 0, min: 0, max: 5 },
  reviews:         { type: Number, default: 0 },
  isFeatured:      { type: Boolean, default: false },
  isExpress:       { type: Boolean, default: false },
  isAvailable:     { type: Boolean, default: true },
  tags:            [{ type: String }],

  // ── Flash Sale fields ──────────────────────────────────────
  flashSale: {
    active:        { type: Boolean, default: false },
    salePrice:     { type: Number,  default: null },
    originalPrice: { type: Number,  default: null },
    endsAt:        { type: Date,    default: null },
    label:         { type: String,  default: '🔥 Flash Sale' },
  },

  // Seller reference
  seller:     { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', default: null },
  sellerName: { type: String, default: 'ApnaRation' },
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', tags: 'text' });

productSchema.virtual('discountPercent').get(function () {
  if (!this.discountedPrice || !this.price) return 0;
  return Math.round(((this.price - this.discountedPrice) / this.price) * 100);
});

module.exports = mongoose.model('Product', productSchema);