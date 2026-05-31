// backend/models/Order.js
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product:         { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name:            { type: String, required: true },
  image:           { type: String },
  price:           { type: Number, required: true },
  discountedPrice: { type: Number },
  quantity:        { type: Number, required: true, min: 1 },
  category:        { type: String },
  seller:          { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', default: null },
});

const addressSchema = new mongoose.Schema({
  name:    { type: String, required: true },
  phone:   { type: String, required: true },
  address: { type: String, required: true },
  city:    { type: String, required: true },
  pincode: { type: String, required: true },
});

const orderSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items:       { type: [orderItemSchema], required: true },
  address:     { type: addressSchema, required: true },
  subtotal:    { type: Number, required: true },
  deliveryFee: { type: Number, default: 0 },
  platformFee: { type: Number, default: 2 },
  discount:    { type: Number, default: 0 },

  // Coupon
  couponCode:     { type: String, default: null },
  couponDiscount: { type: Number, default: 0 },

  // Loyalty
  loyaltyPointsUsed: { type: Number, default: 0 },
  loyaltyDiscount:   { type: Number, default: 0 },

  total: { type: Number, required: true },

  paymentMethod: {
    type: String,
    enum: ['cod','upi','card'],
    default: 'cod',
  },
  paymentStatus: {
    type: String,
    enum: ['pending','paid','failed','refunded'],
    default: 'pending',
  },
  status: {
    type: String,
    enum: ['pending','confirmed','preparing','out_for_delivery','delivered','cancelled'],
    default: 'pending',
  },
  deliveryBoy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DeliveryBoy',
    default: null,
  },
  deliveryStatus: {
    type: String,
    enum: ['unassigned','assigned','picked_up','on_the_way','delivered'],
    default: 'unassigned',
  },
  deliveryBoyEarning: { type: Number, default: 0 },
  pickedUpAt:         { type: Date },
  outForDeliveryAt:   { type: Date },
  estimatedDelivery: { type: Date },
  deliveredAt:       { type: Date },
  cancelReason:      { type: String },
  notes:             { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);