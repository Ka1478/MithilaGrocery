// backend/routes/orders.js
const express  = require('express');
const crypto   = require('crypto');
const Order    = require('../models/Order');
const Cart     = require('../models/Cart');
const Product  = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();


// ── Razorpay setup ────────────────────────────────────────────
let razorpay = null;
try {
  const Razorpay = require('razorpay');
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpay = new Razorpay({
      key_id:     process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
} catch (e) {
  console.log('Razorpay not installed — run: npm install razorpay');
}

// ─── POST /api/orders/create-payment ─────────────────────────
router.post('/create-payment', async (req, res) => {
  try {
    if (!razorpay) {
      return res.status(503).json({ success: false, message: 'Payment gateway not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env' });
    }
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid amount' });
    }
    const order = await razorpay.orders.create({
      amount:   Math.round(amount * 100),
      currency: 'INR',
      receipt:  `rcpt_${Date.now()}`,
    });
    res.json({
      success:  true,
      orderId:  order.id,
      amount:   order.amount,
      currency: order.currency,
      key:      process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/orders/verify-payment ─────────────────────────
router.post('/verify-payment', async (req, res) => {
  try {
    if (!razorpay) {
      return res.status(503).json({ success: false, message: 'Payment gateway not configured' });
    }
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Missing payment details' });
    }
    const sign   = razorpay_order_id + '|' + razorpay_payment_id;
    const digest = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign)
      .digest('hex');
    if (digest !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }
    res.json({ success: true, paymentId: razorpay_payment_id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/orders ─────────────────────────────────────────
router.post('/', protect, async (req, res) => {
  try {
    const { items, address, subtotal, deliveryFee, total, paymentMethod, paymentId, paymentStatus } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must have at least one item' });
    }

    // ── Validate stock BEFORE creating order ──────────────────
    for (const item of items) {
      const product = await Product.findById(item._id);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product "${item.name}" not found` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} unit${product.stock !== 1 ? 's' : ''} of "${product.name}" available. Please update your cart.`,
          productId: product._id,
          availableStock: product.stock,
        });
      }
    }

    // ── Create order items with seller reference ──────────────────
    const orderItems = [];
    for (const item of items) {
      const product = await Product.findById(item._id);
      orderItems.push({
        product:         item._id,
        name:            item.name,
        image:           item.image,
        price:           item.price,
        discountedPrice: item.discountedPrice,
        quantity:        item.quantity,
        category:        item.category,
        seller:          product.seller,  // ← ADD THIS
      });
    }

    const estimatedDelivery = new Date(Date.now() + 20 * 60 * 1000);

    const order = await Order.create({
      user:          req.user._id,
      items:         orderItems,
      address,
      subtotal,
      deliveryFee:   deliveryFee || 0,
      platformFee:   2,
      total,
      paymentMethod: paymentMethod || 'cod',
      paymentStatus: paymentStatus || 'pending',
      estimatedDelivery,
      status:        'confirmed',
    });

    // Clear cart
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

    // ── Decrement stock ───────────────────────────────────────
    for (const item of items) {
      const updated = await Product.findByIdAndUpdate(
        item._id,
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (updated && updated.stock < 0) {
        await Product.findByIdAndUpdate(item._id, { stock: 0 });
      }
    }

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/orders ──────────────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('deliveryBoy', 'name phone vehicleType zone')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/orders/admin/all ────────────────────────────────
router.get('/admin/all', adminOnly, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const orders = await Order.find(filter)
      .populate('user', 'name email phone')
      .populate('deliveryBoy', 'name phone vehicleType zone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Order.countDocuments(filter);
    res.json({ orders, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/orders/:id ──────────────────────────────────────
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('deliveryBoy', 'name phone vehicleType zone');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── PATCH /api/orders/:id/status ────────────────────────────
router.patch('/:id/status', adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'packed', 'out_for_delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const update = { status };
    if (status === 'delivered') update.deliveredAt = new Date();
    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/orders/:id/cancel ─────────────────────────────
router.post('/:id/cancel', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (['delivered', 'cancelled', 'out_for_delivery'].includes(order.status)) {
      return res.status(400).json({ success: false, message: `Cannot cancel a "${order.status}" order` });
    }
    order.status = 'cancelled';
    order.cancelReason = req.body.reason || 'Cancelled by user';
    await order.save();
    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;