// backend/routes/seller.js
const express    = require('express');
const jwt        = require('jsonwebtoken');
const crypto     = require('crypto');
const nodemailer = require('nodemailer');
const Seller     = require('../models/Seller');
const Product    = require('../models/Product');
const Order      = require('../models/Order');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// ── Generate seller JWT ───────────────────────────────────────
const genToken = (id) => jwt.sign({ id, role: 'seller' }, process.env.JWT_SECRET, { expiresIn: '7d' });

// ── Email helper ──────────────────────────────────────────────
const sendEmail = async ({ to, subject, html }) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
  await transporter.sendMail({ from: `"ApnaRation" <${process.env.EMAIL_USER}>`, to, subject, html });
};

// ── Seller auth middleware ────────────────────────────────────
const sellerAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer '))
    token = req.headers.authorization.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Not authorized' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'seller') return res.status(403).json({ message: 'Seller access only' });
    req.seller = await Seller.findById(decoded.id);
    if (!req.seller) return res.status(401).json({ message: 'Seller not found' });
    next();
  } catch {
    res.status(401).json({ message: 'Token invalid' });
  }
};

// ═══════════════════════════════════════════════════════════════
// PUBLIC ROUTES
// ═══════════════════════════════════════════════════════════════

// POST /api/seller/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, shopName, shopDescription,
            shopCategory, shopAddress, shopCity, shopPincode, gstNumber, panNumber } = req.body;

    if (!name || !email || !password || !phone || !shopName || !shopAddress || !shopCity || !shopPincode)
      return res.status(400).json({ message: 'All required fields must be filled' });

    const exists = await Seller.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ message: 'Email already registered as seller' });

    const seller = await Seller.create({
      name, email, password, phone, shopName, shopDescription,
      shopCategory, shopAddress, shopCity, shopPincode, gstNumber, panNumber,
      status: 'pending', isActive: false,
    });

    res.status(201).json({
      success: true,
      message: 'Registration submitted! Admin will review and approve within 24 hours.',
      sellerId: seller._id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/seller/debug/:email  — TEMPORARY DEBUG, remove after fixing
router.get('/debug/:email', async (req, res) => {
  const seller = await Seller.findOne({ email: req.params.email.toLowerCase() }).select('+password');
  if (!seller) return res.json({ found: false });
  res.json({
    found: true,
    status: seller.status,
    isActive: seller.isActive,
    hasPassword: !!seller.password,
    passwordLength: seller.password?.length,
  });
});

// POST /api/seller/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required' });

    const seller = await Seller.findOne({ email: email.toLowerCase() }).select('+password');
    if (!seller)
      return res.status(401).json({ message: 'No seller account found with this email. Please register first.' });

    if (!seller.password)
      return res.status(500).json({ message: 'Account error: password not set. Please contact support.' });

    const match = await seller.matchPassword(password);
    if (!match)
      return res.status(401).json({ message: 'Incorrect password. Please try again.' });

    if (seller.status === 'pending')
      return res.status(403).json({ message: 'Your account is pending admin approval. Please wait.' });
    if (seller.status === 'rejected')
      return res.status(403).json({ message: `Account rejected: ${seller.rejectionReason}` });
    if (seller.status === 'suspended')
      return res.status(403).json({ message: 'Your account has been suspended. Contact support.' });

    const token = genToken(seller._id);
    res.json({
      success: true, token,
      seller: {
        _id: seller._id, name: seller.name, email: seller.email,
        shopName: seller.shopName, shopCategory: seller.shopCategory,
        status: seller.status, totalProducts: seller.totalProducts,
        totalOrders: seller.totalOrders, totalRevenue: seller.totalRevenue,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════
// SELLER PROTECTED ROUTES
// ═══════════════════════════════════════════════════════════════

// GET /api/seller/me
router.get('/me', sellerAuth, (req, res) => res.json({ seller: req.seller }));

// GET /api/seller/dashboard — real stats
router.get('/dashboard', sellerAuth, async (req, res) => {
  try {
    const sellerId = req.seller._id;

    const [products, allOrders] = await Promise.all([
      Product.find({ seller: sellerId }),
      Order.find({ 'items.seller': sellerId }),
    ]);

    // Calculate revenue from orders that contain this seller's products
    const sellerOrders = await Order.find({
      items: { $elemMatch: { seller: sellerId } },
      status: { $ne: 'cancelled' },
    });

    let revenue = 0;
    let itemsSold = 0;
    sellerOrders.forEach(order => {
      order.items.forEach(item => {
        if (item.seller?.toString() === sellerId.toString()) {
          revenue += (item.discountedPrice || item.price) * item.quantity;
          itemsSold += item.quantity;
        }
      });
    });

    // Today's orders
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayOrders = sellerOrders.filter(o => new Date(o.createdAt) >= today);

    // This month
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthOrders = sellerOrders.filter(o => new Date(o.createdAt) >= monthStart);

    // Low stock products
    const lowStock = products.filter(p => p.stock <= 5 && p.stock > 0);
    const outOfStock = products.filter(p => p.stock === 0);

    res.json({
      stats: {
        totalProducts: products.length,
        totalOrders: sellerOrders.length,
        totalRevenue: revenue,
        itemsSold,
        todayOrders: todayOrders.length,
        monthOrders: monthOrders.length,
        lowStockCount: lowStock.length,
        outOfStockCount: outOfStock.length,
      },
      recentOrders: sellerOrders.slice(-5).reverse(),
      lowStockProducts: lowStock,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/seller/products — seller's own products
router.get('/products', sellerAuth, async (req, res) => {
  try {
    const products = await Product.find({ seller: req.seller._id }).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/seller/products — add product
router.post('/products', sellerAuth, async (req, res) => {
  try {
    if (!req.seller.isActive)
      return res.status(403).json({ message: 'Your account is not yet approved' });

    const product = await Product.create({
      ...req.body,
      seller: req.seller._id,
      sellerName: req.seller.shopName,
    });

    await Seller.findByIdAndUpdate(req.seller._id, { $inc: { totalProducts: 1 } });
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/seller/products/:id — edit own product
router.put('/products/:id', sellerAuth, async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, seller: req.seller._id });
    if (!product) return res.status(404).json({ message: 'Product not found or not yours' });
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/seller/products/:id
router.delete('/products/:id', sellerAuth, async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, seller: req.seller._id });
    if (!product) return res.status(404).json({ message: 'Product not found or not yours' });
    await Product.findByIdAndDelete(req.params.id);
    await Seller.findByIdAndUpdate(req.seller._id, { $inc: { totalProducts: -1 } });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/seller/orders — orders with seller's products
router.get('/orders', sellerAuth, async (req, res) => {
  try {
    const orders = await Order.find({
      items: { $elemMatch: { seller: req.seller._id } },
    }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/seller/profile — update shop info
router.put('/profile', sellerAuth, async (req, res) => {
  try {
    const allowed = ['shopName','shopDescription','shopCategory','shopAddress','shopCity','shopPincode','phone','gstNumber'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
    const seller = await Seller.findByIdAndUpdate(req.seller._id, updates, { new: true });
    res.json({ success: true, seller });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════
// ADMIN ROUTES — manage sellers
// ═══════════════════════════════════════════════════════════════

// GET /api/seller/admin/all
router.get('/admin/all', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const sellers = await Seller.find(filter).sort({ createdAt: -1 });
    res.json(sellers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/seller/admin/:id/approve
router.patch('/admin/:id/approve', protect, adminOnly, async (req, res) => {
  try {
    const seller = await Seller.findByIdAndUpdate(
      req.params.id,
      { status: 'approved', isActive: true, approvedAt: new Date() },
      { new: true }
    );
    if (!seller) return res.status(404).json({ message: 'Seller not found' });
    res.json({ success: true, seller });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/seller/admin/:id/reject
router.patch('/admin/:id/reject', protect, adminOnly, async (req, res) => {
  try {
    const seller = await Seller.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected', isActive: false, rejectionReason: req.body.reason || 'Does not meet requirements' },
      { new: true }
    );
    res.json({ success: true, seller });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/seller/admin/:id/suspend
router.patch('/admin/:id/suspend', protect, adminOnly, async (req, res) => {
  try {
    const seller = await Seller.findByIdAndUpdate(
      req.params.id,
      { status: 'suspended', isActive: false },
      { new: true }
    );
    res.json({ success: true, seller });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/seller/forgot-password ─────────────────────────
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

    const seller = await Seller.findOne({ email: email.toLowerCase() });
    if (!seller) {
      return res.json({ success: true, message: 'If this email is registered, a reset link has been sent.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    seller.resetPasswordToken   = crypto.createHash('sha256').update(token).digest('hex');
    seller.resetPasswordExpires = Date.now() + 30 * 60 * 1000;
    await seller.save({ validateBeforeSave: false });

    const resetURL = `${process.env.CLIENT_URL}/seller/reset-password/${token}`;

    await sendEmail({
      to: seller.email,
      subject: 'ApnaRation — Reset Your Seller Password',
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;border-radius:12px;border:1px solid #e5e7eb">
          <h2 style="color:#16a34a;margin-bottom:8px">Reset Your Seller Password</h2>
          <p>Hi <strong>${seller.name}</strong>,</p>
          <p>Click the button below to reset your password. This link expires in <strong>30 minutes</strong>.</p>
          <a href="${resetURL}" style="display:inline-block;margin:24px 0;padding:12px 28px;background:#16a34a;color:#fff;border-radius:8px;text-decoration:none;font-weight:bold">Reset Password</a>
          <p style="color:#6b7280;font-size:13px">If you didn't request this, you can safely ignore this email.</p>
        </div>
      `,
    });

    res.json({ success: true, message: 'If this email is registered, a reset link has been sent.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to send email. Try again later.' });
  }
});

// ─── POST /api/seller/reset-password/:token ───────────────────
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const seller = await Seller.findOne({
      resetPasswordToken:   hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    }).select('+password');

    if (!seller) {
      return res.status(400).json({ success: false, message: 'Reset link is invalid or has expired.' });
    }

    seller.password             = password;
    seller.resetPasswordToken   = undefined;
    seller.resetPasswordExpires = undefined;
    await seller.save();

    res.json({ success: true, message: 'Password reset successfully! You can now log in.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
// POST /api/seller/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email)
      return res.status(400).json({ success: false, message: 'Email is required' });

    const seller = await Seller.findOne({ email: email.toLowerCase() });
    if (!seller)
      return res.json({ success: true, message: 'If this email is registered, a reset link has been sent.' });

    const token = crypto.randomBytes(32).toString('hex');
    seller.resetPasswordToken   = crypto.createHash('sha256').update(token).digest('hex');
    seller.resetPasswordExpires = Date.now() + 30 * 60 * 1000;
    await seller.save({ validateBeforeSave: false });

    const resetURL = `${process.env.CLIENT_URL}/seller/reset-password/${token}`;

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
    await transporter.sendMail({
      from: `"ApnaRation" <${process.env.EMAIL_USER}>`,
      to: seller.email,
      subject: 'ApnaRation — Reset Your Seller Password',
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;border-radius:12px;border:1px solid #e5e7eb">
          <h2 style="color:#16a34a;margin-bottom:8px">Reset Your Seller Password</h2>
          <p>Hi <strong>${seller.name}</strong>,</p>
          <p>Click the button below to reset your password. This link expires in <strong>30 minutes</strong>.</p>
          <a href="${resetURL}" style="display:inline-block;margin:24px 0;padding:12px 28px;background:#16a34a;color:#fff;border-radius:8px;text-decoration:none;font-weight:bold">Reset Password</a>
          <p style="color:#6b7280;font-size:13px">If you did not request this, ignore this email.</p>
        </div>
      `,
    });

    res.json({ success: true, message: 'If this email is registered, a reset link has been sent.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to send email. Try again later.' });
  }
});

// POST /api/seller/reset-password/:token
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6)
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });

    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const seller = await Seller.findOne({
      resetPasswordToken:   hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    }).select('+password');

    if (!seller)
      return res.status(400).json({ success: false, message: 'Reset link is invalid or has expired.' });

    seller.password             = password;
    seller.resetPasswordToken   = undefined;
    seller.resetPasswordExpires = undefined;
    await seller.save();

    res.json({ success: true, message: 'Password reset successfully! You can now log in.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


module.exports = router;