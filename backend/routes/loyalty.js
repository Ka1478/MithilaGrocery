// backend/routes/loyalty.js
const express = require('express');
const User    = require('../models/User');
const Order   = require('../models/Order');
const { protect } = require('../middleware/auth');

const router = express.Router();

const POINTS_PER_RUPEE  = 0.1;  // 1 point per ₹10
const POINTS_PER_REDEEM = 10;   // 10 points = ₹1
const MIN_REDEEM        = 100;  // min 100 points

// GET /api/loyalty
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('loyaltyPoints totalPointsEarned referralCode referralCount referralCredits');

    const points      = user.loyaltyPoints      || 0;
    const totalEarned = user.totalPointsEarned  || 0;
    const redeemValue = Math.floor(points / POINTS_PER_REDEEM);

    res.json({
      points,
      totalEarned,
      redeemValue,
      canRedeem:       points >= MIN_REDEEM,
      minRedeem:       MIN_REDEEM,
      referralCode:    user.referralCode    || '',
      referralCount:   user.referralCount   || 0,
      referralCredits: user.referralCredits || 0,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/loyalty/earn — called after order
router.post('/earn', protect, async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findOne({ _id: orderId, user: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const points = Math.floor(order.total * POINTS_PER_RUPEE);
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { loyaltyPoints: points, totalPointsEarned: points },
    });

    res.json({ success: true, pointsEarned: points });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/loyalty/redeem
router.post('/redeem', protect, async (req, res) => {
  try {
    const { points } = req.body;
    const user = await User.findById(req.user._id);

    if (points < MIN_REDEEM)
      return res.status(400).json({ message: `Minimum ${MIN_REDEEM} points required` });
    if (user.loyaltyPoints < points)
      return res.status(400).json({ message: 'Insufficient points' });

    const discount = Math.floor(points / POINTS_PER_REDEEM);
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { loyaltyPoints: -points },
    });

    res.json({ success: true, discount, pointsUsed: points });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/loyalty/referral — apply friend's referral code
router.post('/referral', protect, async (req, res) => {
  try {
    const { referralCode } = req.body;
    if (!referralCode) return res.status(400).json({ message: 'Referral code required' });

    const referrer = await User.findOne({ referralCode: referralCode.toUpperCase() });
    if (!referrer) return res.status(404).json({ message: 'Invalid referral code' });

    if (referrer._id.toString() === req.user._id.toString())
      return res.status(400).json({ message: 'You cannot use your own referral code' });

    const user = await User.findById(req.user._id);
    if (user.referredBy)
      return res.status(400).json({ message: 'You have already used a referral code' });

    // Give 500 points to both users
    await User.findByIdAndUpdate(referrer._id, {
      $inc: { loyaltyPoints: 500, totalPointsEarned: 500, referralCount: 1, referralCredits: 50 },
    });
    await User.findByIdAndUpdate(req.user._id, {
      $set: { referredBy: referrer._id },
      $inc: { loyaltyPoints: 500, totalPointsEarned: 500 },
    });

    res.json({
      success: true,
      message: '🎉 Referral applied! You and your friend both earned 500 points (₹50 value)!',
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;