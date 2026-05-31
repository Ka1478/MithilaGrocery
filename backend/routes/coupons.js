// backend/routes/coupons.js
const express = require('express');
const Coupon  = require('../models/Coupon');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// ─── POST /api/coupons/validate ───────────────────────────────
// Customer validates a coupon code
router.post('/validate', async (req, res) => {
  try {
    const { code, orderAmount } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Coupon code required' });

    const coupon = await Coupon.findOne({ code: code.toUpperCase().trim() });

    if (!coupon)
      return res.status(404).json({ success: false, message: 'Invalid coupon code' });

    if (!coupon.isActive)
      return res.status(400).json({ success: false, message: 'This coupon is no longer active' });

    if (coupon.expiresAt && new Date() > coupon.expiresAt)
      return res.status(400).json({ success: false, message: 'This coupon has expired' });

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit)
      return res.status(400).json({ success: false, message: 'This coupon has reached its usage limit' });

    if (orderAmount < coupon.minOrder)
      return res.status(400).json({
        success: false,
        message: `Minimum order amount of ₹${coupon.minOrder} required for this coupon`,
      });

    // Calculate discount
    let discount = 0;
    if (coupon.type === 'flat') {
      discount = coupon.value;
    } else {
      discount = Math.round((orderAmount * coupon.value) / 100);
      if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    }

    discount = Math.min(discount, orderAmount); // can't exceed order amount

    res.json({
      success:     true,
      coupon: {
        code:     coupon.code,
        type:     coupon.type,
        value:    coupon.value,
        discount,
        message:  coupon.type === 'flat'
          ? `₹${coupon.value} off applied!`
          : `${coupon.value}% off — You save ₹${discount}!`,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/coupons/use ────────────────────────────────────
// Called when order is placed with coupon
router.post('/use', protect, async (req, res) => {
  try {
    const { code } = req.body;
    await Coupon.findOneAndUpdate(
      { code: code.toUpperCase() },
      { $inc: { usedCount: 1 } }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/coupons — Admin: list all coupons ───────────────
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/coupons — Admin: create coupon ─────────────────
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { code, type, value, minOrder, maxDiscount, usageLimit, expiresAt } = req.body;
    if (!code || !value)
      return res.status(400).json({ success: false, message: 'Code and value are required' });

    const coupon = await Coupon.create({
      code: code.toUpperCase().trim(),
      type:        type        || 'percent',
      value:       Number(value),
      minOrder:    Number(minOrder)    || 0,
      maxDiscount: maxDiscount ? Number(maxDiscount) : null,
      usageLimit:  usageLimit  ? Number(usageLimit)  : null,
      expiresAt:   expiresAt   ? new Date(expiresAt) : null,
    });
    res.status(201).json({ success: true, coupon });
  } catch (err) {
    if (err.code === 11000)
      return res.status(409).json({ success: false, message: 'Coupon code already exists' });
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── PATCH /api/coupons/:id — Admin: toggle active ────────────
router.patch('/:id', protect, adminOnly, async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(
      req.params.id, req.body, { new: true }
    );
    res.json({ success: true, coupon });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── DELETE /api/coupons/:id — Admin: delete coupon ──────────
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;