// backend/models/Seller.js
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const sellerSchema = new mongoose.Schema({
  // ── Account ──────────────────────────────────────────────────
  name:     { type: String, required: [true, 'Owner name is required'], trim: true },
  email:    { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
  password: { type: String, required: [true, 'Password is required'], minlength: 6, select: false },
  phone:    { type: String, required: [true, 'Phone is required'], trim: true },

  // ── Shop Info ─────────────────────────────────────────────────
  shopName:        { type: String, required: [true, 'Shop name is required'], trim: true },
  shopDescription: { type: String, default: '' },
  shopCategory: {
    type: String,
    enum: ['Fruits','Vegetables','Dairy','Snacks','Beverages','Bakery','Household','Personal Care','Mixed'],
    default: 'Mixed',
  },
  shopAddress: { type: String, required: [true, 'Address is required'] },
  shopCity:    { type: String, required: [true, 'City is required'] },
  shopPincode: { type: String, required: [true, 'Pincode is required'] },

  // ── Business Details ──────────────────────────────────────────
  gstNumber: { type: String, trim: true, default: '' },
  panNumber: { type: String, trim: true, default: '' },

  // ── Status ────────────────────────────────────────────────────
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'suspended'],
    default: 'pending',
  },
  isActive:        { type: Boolean, default: false },
  rejectionReason: { type: String, default: '' },
  approvedAt:      { type: Date },

  // ── Stats (live-calculated via virtuals) ──────────────────────
  totalProducts: { type: Number, default: 0 },
  totalOrders:   { type: Number, default: 0 },
  totalRevenue:  { type: Number, default: 0 },
  // Password Reset
  resetPasswordToken:   { type: String },
  resetPasswordExpires: { type: Date },
}, { timestamps: true });

sellerSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

sellerSchema.methods.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('Seller', sellerSchema);