const express    = require('express');
const jwt        = require('jsonwebtoken');
const crypto     = require('crypto');
const nodemailer = require('nodemailer');
const DeliveryBoy = require('../models/DeliveryBoy');
const Order      = require('../models/Order');
const { protect, adminOnly, deliveryAuth } = require('../middleware/auth');

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id, role: 'delivery' }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const sendEmail = async ({ to, subject, html }) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({ from: `"ApnaRation" <${process.env.EMAIL_USER}>`, to, subject, html });
};

const normalizeDeliveryBoy = (deliveryBoy) => ({
  _id: deliveryBoy._id,
  name: deliveryBoy.name,
  email: deliveryBoy.email,
  phone: deliveryBoy.phone,
  photo: deliveryBoy.photo,
  vehicleType: deliveryBoy.vehicleType,
  vehicleNumber: deliveryBoy.vehicleNumber,
  currentLocation: deliveryBoy.currentLocation,
  isOnline: deliveryBoy.isOnline,
  isActive: deliveryBoy.isActive,
  isApproved: deliveryBoy.isApproved,
  zone: deliveryBoy.zone,
  rating: deliveryBoy.rating,
  totalDeliveries: deliveryBoy.totalDeliveries,
  totalEarnings: deliveryBoy.totalEarnings,
});

// ─── Public • Register ─────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, vehicleType, vehicleNumber, zone } = req.body;
    if (!name || !email || !phone || !password || !vehicleType || !vehicleNumber || !zone) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const existing = await DeliveryBoy.findOne({ $or: [
      { email: email.toLowerCase() },
      { phone },
    ] });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email or phone already registered' });
    }

    await DeliveryBoy.create({
      name,
      email: email.toLowerCase(),
      phone,
      password,
      vehicleType,
      vehicleNumber,
      zone,
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful. Your account is pending approval.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── Public • Login ────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const deliveryBoy = await DeliveryBoy.findOne({ email: email.toLowerCase() }).select('+password');
    if (!deliveryBoy || !(await deliveryBoy.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    if (!deliveryBoy.isActive) {
      return res.status(403).json({ success: false, message: 'Account is suspended' });
    }
    if (!deliveryBoy.isApproved) {
      return res.status(403).json({ success: false, message: 'Account pending approval' });
    }

    const token = generateToken(deliveryBoy._id);
    res.json({ success: true, token, deliveryBoy: normalizeDeliveryBoy(deliveryBoy) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── Public • Forgot Password ─────────────────────────────
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

    const deliveryBoy = await DeliveryBoy.findOne({ email: email.toLowerCase() });
    if (!deliveryBoy) {
      return res.json({ success: true, message: 'If this email is registered, a reset link has been sent.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    deliveryBoy.resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');
    deliveryBoy.resetPasswordExpires = Date.now() + 30 * 60 * 1000;
    await deliveryBoy.save({ validateBeforeSave: false });

    const resetURL = `${process.env.CLIENT_URL}/delivery/reset-password/${token}`;
    await sendEmail({
      to: deliveryBoy.email,
      subject: 'ApnaRation Delivery — Reset Your Password',
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;border-radius:12px;border:1px solid #e5e7eb">
          <h2 style="color:#16a34a;margin-bottom:8px">Reset Your Delivery Password</h2>
          <p>Hi <strong>${deliveryBoy.name}</strong>,</p>
          <p>Click the button below — this link expires in <strong>30 minutes</strong>.</p>
          <a href="${resetURL}" style="display:inline-block;margin:24px 0;padding:12px 28px;background:#16a34a;color:#fff;border-radius:8px;text-decoration:none;font-weight:bold">Reset Password</a>
          <p style="color:#6b7280;font-size:13px">If you didn't request this, ignore this email.</p>
        </div>
      `,
    });

    res.json({ success: true, message: 'If this email is registered, a reset link has been sent.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to send email. Try again later.' });
  }
});

// ─── Public • Reset Password ───────────────────────────────
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const deliveryBoy = await DeliveryBoy.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!deliveryBoy) {
      return res.status(400).json({ success: false, message: 'Reset link is invalid or has expired.' });
    }

    deliveryBoy.password = password;
    deliveryBoy.resetPasswordToken = undefined;
    deliveryBoy.resetPasswordExpires = undefined;
    await deliveryBoy.save();

    res.json({ success: true, message: 'Password reset successfully! You can now log in.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── Delivery Boy • Profile ────────────────────────────────
router.get('/me', deliveryAuth, async (req, res) => {
  res.json({ success: true, deliveryBoy: normalizeDeliveryBoy(req.deliveryBoy) });
});

router.put('/profile', deliveryAuth, async (req, res) => {
  try {
    const { name, phone, vehicleType, vehicleNumber, zone } = req.body;
    if (!name || !phone || !vehicleType || !vehicleNumber || !zone) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const existingPhone = await DeliveryBoy.findOne({ phone, _id: { $ne: req.deliveryBoy._id } });
    if (existingPhone) {
      return res.status(409).json({ success: false, message: 'Phone number already in use' });
    }

    const updated = await DeliveryBoy.findByIdAndUpdate(
      req.deliveryBoy._id,
      { name, phone, vehicleType, vehicleNumber, zone },
      { new: true, runValidators: true }
    );

    res.json({ success: true, deliveryBoy: normalizeDeliveryBoy(updated) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/change-password', deliveryAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Both fields are required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
    }

    const deliveryBoy = await DeliveryBoy.findById(req.deliveryBoy._id).select('+password');
    const isMatch = await deliveryBoy.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    deliveryBoy.password = newPassword;
    await deliveryBoy.save();
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/toggle-online', deliveryAuth, async (req, res) => {
  try {
    const updated = await DeliveryBoy.findByIdAndUpdate(
      req.deliveryBoy._id,
      { isOnline: !req.deliveryBoy.isOnline },
      { new: true }
    );
    res.json({ success: true, deliveryBoy: normalizeDeliveryBoy(updated) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/location', deliveryAuth, async (req, res) => {
  try {
    const { lat, lng } = req.body;
    if (typeof lat !== 'number' || typeof lng !== 'number') {
      return res.status(400).json({ success: false, message: 'Latitude and longitude are required' });
    }
    const updated = await DeliveryBoy.findByIdAndUpdate(
      req.deliveryBoy._id,
      { currentLocation: { lat, lng } },
      { new: true }
    );
    res.json({ success: true, deliveryBoy: normalizeDeliveryBoy(updated) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/orders', deliveryAuth, async (req, res) => {
  try {
    const orders = await Order.find({
      deliveryBoy: req.deliveryBoy._id,
      deliveryStatus: { $in: ['assigned', 'picked_up', 'on_the_way'] },
    })
      .populate('user', 'name phone')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/orders/history', deliveryAuth, async (req, res) => {
  try {
    const orders = await Order.find({
      deliveryBoy: req.deliveryBoy._id,
      deliveryStatus: { $in: ['delivered', 'cancelled'] },
    })
      .populate('user', 'name phone')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/orders/available', deliveryAuth, async (req, res) => {
  try {
    if (!req.deliveryBoy.isOnline) return res.json([]);
    const orders = await Order.find({
      deliveryBoy: null,
      deliveryStatus: 'unassigned',
      status: { $in: ['confirmed', 'processing'] },
    })
      .populate('user', 'name phone')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/orders/:orderId/accept-available', deliveryAuth, async (req, res) => {
  try {
    if (!req.deliveryBoy.isOnline) return res.status(403).json({ success: false, message: 'You must be online to accept orders' });
    const order = await Order.findOne({ _id: req.params.orderId, deliveryBoy: null, deliveryStatus: 'unassigned' });
    if (!order) return res.status(404).json({ success: false, message: 'Order not available' });
    order.deliveryBoy = req.deliveryBoy._id;
    order.deliveryStatus = 'assigned';
    order.deliveryBoyEarning = 30; // Base earning, can be customized
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/orders/:orderId/reject', deliveryAuth, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.orderId, deliveryBoy: req.deliveryBoy._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.deliveryStatus !== 'assigned') {
      return res.status(400).json({ success: false, message: 'Order cannot be rejected' });
    }
    order.deliveryBoy = null;
    order.deliveryStatus = 'unassigned';
    order.deliveryBoyEarning = 0;
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/orders/:orderId/accept', deliveryAuth, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.orderId, deliveryBoy: req.deliveryBoy._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.deliveryStatus !== 'assigned') {
      return res.status(400).json({ success: false, message: 'Order cannot be accepted' });
    }
    order.deliveryStatus = 'picked_up';
    order.pickedUpAt = new Date();
    order.status = 'out_for_delivery';
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/orders/:orderId/status', deliveryAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['picked_up', 'on_the_way', 'delivered'];
    if (!valid.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const order = await Order.findOne({ _id: req.params.orderId, deliveryBoy: req.deliveryBoy._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.deliveryStatus === 'delivered') {
      return res.status(400).json({ success: false, message: 'Order already delivered' });
    }

    if (status === 'picked_up') {
      if (order.deliveryStatus !== 'assigned') {
        return res.status(400).json({ success: false, message: 'Order is not in assigned state' });
      }
      order.deliveryStatus = 'picked_up';
      order.pickedUpAt = new Date();
      order.status = 'out_for_delivery';
    }

    if (status === 'on_the_way') {
      if (!['picked_up', 'assigned'].includes(order.deliveryStatus)) {
        return res.status(400).json({ success: false, message: 'Cannot move order to on the way' });
      }
      order.deliveryStatus = 'on_the_way';
      order.outForDeliveryAt = new Date();
      order.status = 'out_for_delivery';
    }

    if (status === 'delivered') {
      order.deliveryStatus = 'delivered';
      order.status = 'delivered';
      order.deliveredAt = new Date();
      await order.save();
      await DeliveryBoy.findByIdAndUpdate(req.deliveryBoy._id, {
        $inc: {
          totalDeliveries: 1,
          totalEarnings: order.deliveryBoyEarning || 0,
        },
      });
      return res.json(order);
    }

    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/earnings', deliveryAuth, async (req, res) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - 6);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const deliveredOrders = await Order.find({
      deliveryBoy: req.deliveryBoy._id,
      deliveryStatus: 'delivered',
      status: 'delivered',
    });

    const todayEarnings = deliveredOrders
      .filter(o => o.deliveredAt >= todayStart)
      .reduce((sum, o) => sum + (o.deliveryBoyEarning || 0), 0);
    const weekEarnings = deliveredOrders
      .filter(o => o.deliveredAt >= weekStart)
      .reduce((sum, o) => sum + (o.deliveryBoyEarning || 0), 0);
    const monthEarnings = deliveredOrders
      .filter(o => o.deliveredAt >= monthStart)
      .reduce((sum, o) => sum + (o.deliveryBoyEarning || 0), 0);

    const recent = await Order.find({
      deliveryBoy: req.deliveryBoy._id,
      deliveryStatus: 'delivered',
      status: 'delivered',
    })
      .populate('user', 'name')
      .sort({ deliveredAt: -1 })
      .limit(10);

    res.json({
      todayEarnings,
      weekEarnings,
      monthEarnings,
      totalEarnings: req.deliveryBoy.totalEarnings || 0,
      totalDeliveries: req.deliveryBoy.totalDeliveries || 0,
      recent,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/stats', deliveryAuth, async (req, res) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - 6);

    const todayDeliveries = await Order.countDocuments({
      deliveryBoy: req.deliveryBoy._id,
      deliveryStatus: 'delivered',
      status: 'delivered',
      deliveredAt: { $gte: todayStart },
    });

    const weekDeliveries = await Order.countDocuments({
      deliveryBoy: req.deliveryBoy._id,
      deliveryStatus: 'delivered',
      status: 'delivered',
      deliveredAt: { $gte: weekStart },
    });

    res.json({
      todayDeliveries,
      weekDeliveries,
      rating: req.deliveryBoy.rating || 0,
      totalDeliveries: req.deliveryBoy.totalDeliveries || 0,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── Admin ─────────────────────────────────────────────────
// GET /api/delivery/admin/all — list all delivery boys (with filters: isApproved, isOnline)

router.get('/admin/all', protect, adminOnly, async (req, res) => {
  try {
    let query = {};
    if (req.query.status) {
      if (req.query.status === 'pending') {
        query = { isApproved: false, rejectionReason: { $exists: false } };
      } else if (req.query.status === 'approved') {
        query = { isApproved: true, isActive: true };
      } else if (req.query.status === 'suspended') {
        query = { isApproved: true, isActive: false };
      } else if (req.query.status === 'rejected') {
        query = { isApproved: false, rejectionReason: { $exists: true } };
      }
    }

    const deliveries = await DeliveryBoy.find(query).sort({ createdAt: -1 });
    // Add computed status field for frontend
    const deliveryBoys = deliveries.map(delivery => {
      let status = 'pending';
      if (delivery.isApproved && delivery.isActive) status = 'approved';
      else if (delivery.isApproved && !delivery.isActive) status = 'suspended';
      else if (!delivery.isApproved && delivery.rejectionReason) status = 'rejected';
      return { ...delivery.toObject(), status };
    });

    res.json({ success: true, deliveryBoys });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PATCH /api/delivery/admin/:id/reject — reject delivery boy with reason
router.patch('/admin/:id/reject', protect, adminOnly, async (req, res) => {
  try {
    const { rejectionReason } = req.body;
    if (!rejectionReason) return res.status(400).json({ success: false, message: 'Rejection reason is required' });

    const updated = await DeliveryBoy.findByIdAndUpdate(req.params.id, { rejectionReason }, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Delivery boy not found' });
    res.json({ success: true, deliveryBoy: normalizeDeliveryBoy(updated) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/admin/:id/approve', protect, adminOnly, async (req, res) => {
  try {
    const updated = await DeliveryBoy.findByIdAndUpdate(req.params.id, { isApproved: true, isActive: true }, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Delivery boy not found' });
    res.json({ success: true, deliveryBoy: normalizeDeliveryBoy(updated) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/admin/:id/suspend', protect, adminOnly, async (req, res) => {
  try {
    const updated = await DeliveryBoy.findByIdAndUpdate(req.params.id, { isActive: false, isOnline: false }, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Delivery boy not found' });
    res.json({ success: true, deliveryBoy: normalizeDeliveryBoy(updated) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/admin/assign', protect, adminOnly, async (req, res) => {
  try {
    const { orderId, deliveryBoyId, deliveryBoyEarning = 30 } = req.body;
    if (!orderId || !deliveryBoyId) {
      return res.status(400).json({ success: false, message: 'Order and delivery boy are required' });
    }

    const deliveryBoy = await DeliveryBoy.findById(deliveryBoyId);
    if (!deliveryBoy || !deliveryBoy.isApproved || !deliveryBoy.isOnline || !deliveryBoy.isActive) {
      return res.status(400).json({ success: false, message: 'Delivery boy must be active, approved, and online' });
    }

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.deliveryBoy) {
      return res.status(400).json({ success: false, message: 'Order already assigned' });
    }
    if (order.status === 'delivered' || order.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Cannot assign this order' });
    }

    order.deliveryBoy = deliveryBoy._id;
    order.deliveryStatus = 'assigned';
    order.deliveryBoyEarning = Number(deliveryBoyEarning) || 30;
    await order.save();

    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/admin/available', protect, adminOnly, async (req, res) => {
  try {
    const deliveryBoys = await DeliveryBoy.find({ isApproved: true, isOnline: true, isActive: true }).select('name phone vehicleType zone rating totalDeliveries totalEarnings');
    res.json(deliveryBoys);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
