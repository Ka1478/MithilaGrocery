// backend/models/User.js
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const crypto   = require('crypto');

const userSchema = new mongoose.Schema({
  name:  { type: String, required: [true, 'Name is required'], trim: true, minlength: 2 },
  email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
 phone:          { type: String, trim: true },
phoneVerified:  { type: Boolean, default: false },
otp:            { type: String },
otpExpires:     { type: Date },

  isAdmin:  { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },

  googleId: { type: String, default: null },

  // ── Wishlist ──────────────────────────────────────────────
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],

  // ── Loyalty Points ────────────────────────────────────────
  loyaltyPoints: { type: Number, default: 0 },
  totalPointsEarned: { type: Number, default: 0 },

  // ── Referral ──────────────────────────────────────────────
  referralCode:     { type: String, unique: true, sparse: true },
  referredBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  referralCount:    { type: Number, default: 0 },
  referralCredits:  { type: Number, default: 0 },

  // ── Saved Addresses ───────────────────────────────────────
  addresses: [{
    label:     { type: String, default: 'Home' },
    street:    String,
    city:      String,
    state:     String,
    pincode:   String,
    isDefault: { type: Boolean, default: false },
  }],

  // ── Password Reset ────────────────────────────────────────
  resetPasswordToken:   { type: String },
    resetPasswordExpires: { type: Date },
    // Referral System
    referralCode:   { type: String, unique: true, sparse: true },
    referredBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    referralCount:  { type: Number, default: 0 },
    referralCredit: { type: Number, default: 0 }, // total ₹ credit earned from referrals
}, { timestamps: true });

// Hash password
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Generate referral code on first save
userSchema.pre('save', function (next) {
  if (!this.referralCode) {
    this.referralCode = crypto.randomBytes(4).toString('hex').toUpperCase();
  }
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);