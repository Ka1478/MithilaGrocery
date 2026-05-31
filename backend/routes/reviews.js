// backend/routes/reviews.js
const express = require('express');
const Review  = require('../models/Review');
const Order   = require('../models/Order');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/reviews/:productId — get reviews for a product
router.get('/:productId', async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/reviews — add a review (must be logged in + must have purchased)
router.post('/', protect, async (req, res) => {
  try {
    const { productId, orderId, rating, title, comment } = req.body;
    if (!productId || !orderId || !rating)
      return res.status(400).json({ message: 'Product, order, and rating are required' });

    // Verify this user actually bought this product
    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
      'items.product': productId,
      status: 'delivered',
    });
    if (!order)
      return res.status(403).json({ message: 'You can only review products you have purchased and received' });

    // Check duplicate
    const existing = await Review.findOne({ product: productId, user: req.user._id });
    if (existing)
      return res.status(409).json({ message: 'You have already reviewed this product' });

    const review = await Review.create({
      product: productId,
      user: req.user._id,
      order: orderId,
      rating, title, comment,
      isVerifiedPurchase: true,
    });

    await review.populate('user', 'name');
    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/reviews/:id — delete own review
router.delete('/:id', protect, async (req, res) => {
  try {
    const review = await Review.findOne({ _id: req.params.id, user: req.user._id });
    if (!review) return res.status(404).json({ message: 'Review not found' });
    await Review.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
