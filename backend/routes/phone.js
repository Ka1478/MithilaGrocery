// backend/routes/phone.js
// Phone OTP login using Fast2SMS (free for India)
// Sign up at fast2sms.com and get API key → add to .env as FAST2SMS_KEY
const express = require('express');
const jwt     = require('jsonwebtoken');
const crypto  = require('crypto');
const axios   = require('axios');
const User    = require('../models/User');

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Helper — send OTP via Fast2SMS
const sendOTP = async (phone, otp) => {
  if (!process.env.FAST2SMS_KEY) {
    // Dev mode — just log the OTP
    console.log(`📱 OTP for ${phone}: ${otp}`);
    return true;
  }
  try {
    await axios.post('https://www.fast2sms.com/dev/bulkV2', {
      route:    'otp',
      variables_values: otp,
      numbers:  phone,
    }, {
      headers: { authorization: process.env.FAST2SMS_KEY },
    });
    return true;
  } catch (err) {
    console.error('SMS error:', err.message);
    return false;
  }
};

// ─── POST /api/phone/send-otp ──────────────────────────────────
router.post('/send-otp', async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone || phone.length !== 10 || !/^\d+$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'Enter a valid 10-digit phone number' });
    }

    // Generate 6-digit OTP
    const otp        = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Find or create user
    let user = await User.findOne({ phone });
    if (!user) {
      user = await User.create({
        name:     `User${phone.slice(-4)}`,
        email:    `phone_${phone}@apnaration.temp`,
        password: crypto.randomBytes(16).toString('hex'), // random password
        phone,
      });
    }

    // Save OTP
    user.otp        = otp;
    user.otpExpires = otpExpires;
    await user.save({ validateBeforeSave: false });

    // Send OTP
    await sendOTP(phone, otp);

    res.json({
      success: true,
      message: process.env.FAST2SMS_KEY
        ? `OTP sent to +91 ${phone}`
        : `[DEV] OTP: ${otp} (check backend console)`,
      isNewUser: !user.phoneVerified,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/phone/verify-otp ────────────────────────────────
router.post('/verify-otp', async (req, res) => {
  try {
    const { phone, otp, name } = req.body;
    if (!phone || !otp) {
      return res.status(400).json({ success: false, message: 'Phone and OTP required' });
    }

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Phone number not found' });
    }

    if (!user.otp || !user.otpExpires) {
      return res.status(400).json({ success: false, message: 'No OTP requested. Please request a new one.' });
    }

    if (new Date() > user.otpExpires) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    if (user.otp !== otp.trim()) {
      return res.status(400).json({ success: false, message: 'Incorrect OTP. Please try again.' });
    }

    // OTP correct — mark phone as verified
    user.phoneVerified = true;
    user.otp           = undefined;
    user.otpExpires    = undefined;
    if (name && !user.phoneVerified) user.name = name;
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        _id:     user._id,
        name:    user.name,
        email:   user.email,
        phone:   user.phone,
        isAdmin: user.isAdmin,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;