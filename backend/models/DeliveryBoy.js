const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const locationSchema = new mongoose.Schema({
  lat: { type: Number, default: 0 },
  lng: { type: Number, default: 0 },
}, { _id: false });

const deliveryBoySchema = new mongoose.Schema({
  name:           { type: String, required: [true, 'Name is required'], trim: true },
  email:          { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
  phone:          { type: String, required: [true, 'Phone is required'], unique: true, trim: true },
  password:       { type: String, required: true, minlength: 6, select: false },
  photo:          { type: String, default: '' },
  vehicleType:    { type: String, enum: ['bike','bicycle','scooter'], required: true },
  vehicleNumber:  { type: String, trim: true, required: true },
  currentLocation:{ type: locationSchema, default: () => ({ lat: 0, lng: 0 }) },
  isOnline:       { type: Boolean, default: false },
  isActive:       { type: Boolean, default: true },
  isApproved:     { type: Boolean, default: false },
  zone:           { type: String, trim: true, default: '' },
  rating:         { type: Number, default: 0 },
  totalDeliveries:{ type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  resetPasswordToken:   { type: String },
  resetPasswordExpires: { type: Date },
}, { timestamps: true });

// Hash password when creating or updating it
deliveryBoySchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

deliveryBoySchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('DeliveryBoy', deliveryBoySchema);
