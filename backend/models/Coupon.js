// backend/models/Coupon.js
const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code:        { type: String, required: true, unique: true, uppercase: true, trim: true },
  type:        { type: String, enum: ['flat', 'percent'], default: 'percent' },
  value:       { type: Number, required: true },  // ₹ amount or % off
  minOrder:    { type: Number, default: 0 },       // min order amount to apply
  maxDiscount: { type: Number, default: null },    // max discount cap for percent type
  usageLimit:  { type: Number, default: null },    // null = unlimited
  usedCount:   { type: Number, default: 0 },
  isActive:    { type: Boolean, default: true },
  expiresAt:   { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Coupon', couponSchema);