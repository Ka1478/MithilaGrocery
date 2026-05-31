// backend/middleware/auth.js
const jwt         = require('jsonwebtoken');
const User        = require('../models/User');
const DeliveryBoy = require('../models/DeliveryBoy');

// ─── Protect: verify JWT ───────────────────────────────────────
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized — no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

// ─── DeliveryBoy auth ───────────────────────────────────────
const deliveryAuth = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized — no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'delivery') {
      return res.status(403).json({ success: false, message: 'Delivery access required' });
    }

    req.deliveryBoy = await DeliveryBoy.findById(decoded.id).select('-password');
    if (!req.deliveryBoy) {
      return res.status(401).json({ success: false, message: 'Delivery boy not found' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

// ─── AdminOnly: check isAdmin flag ────────────────────────────
const adminOnly = (req, res, next) => {
  if (req.user && req.user.isAdmin) return next();
  res.status(403).json({ success: false, message: 'Admin access required' });
};

module.exports = { protect, adminOnly, deliveryAuth };
