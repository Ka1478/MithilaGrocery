// backend/routes/sellers.js
const express = require('express');
const jwt     = require('jsonwebtoken');
const Seller  = require('../models/Seller');
const User    = require('../models/User');
const Product = require('../models/Product');
const Order   = require('../models/Order');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// ─── Helper: generate token ────────────────────────────────────
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// ─── POST /api/sellers/register ────────────────────────────────
// Seller registers both a User account + Seller profile
router.post('/register', async (req, res) => {
  try {
    const {
      ownerName, email, password, phone,
      shopName, gstNumber, description,
      street, city, state, pincode, categories,
    } = req.body;

    // Validate required fields
    if (!ownerName || !email || !password || !phone || !shopName || !street || !city || !state || !pincode) {
      return res.status(400).json({ success: false, message: 'All required fields must be filled' });
    }

    // Check if email exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    // Create User with seller role
    const user = await User.create({
      name:     ownerName,
      email,
      password,
      phone,
      role:     'seller',
      isActive: true,
    });

    // Create Seller profile
    const seller = await Seller.create({
      user:        user._id,
      ownerName,
      shopName,
      email,
      phone,
      gstNumber:   gstNumber || '',
      description: description || '',
      address:     { street, city, state, pincode },
      categories:  categories || [],
      status:      'pending', // Admin must approve
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Seller registered successfully! Your account is pending admin approval.',
      token,
      user: {
        _id:     user._id,
        name:    user.name,
        email:   user.email,
        role:    user.role,
        isAdmin: user.isAdmin,
      },
      seller,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/sellers/profile ──────────────────────────────────
// Get current seller's profile
router.get('/profile', protect, async (req, res) => {
  try {
    const seller = await Seller.findOne({ user: req.user._id }).populate('user', 'name email phone');
    if (!seller) return res.status(404).json({ success: false, message: 'Seller profile not found' });
    res.json(seller);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── PUT /api/sellers/profile ──────────────────────────────────
// Update seller profile
router.put('/profile', protect, async (req, res) => {
  try {
    const seller = await Seller.findOne({ user: req.user._id });
    if (!seller) return res.status(404).json({ success: false, message: 'Seller profile not found' });

    const { shopName, phone, gstNumber, description, street, city, state, pincode, categories } = req.body;

    if (shopName)    seller.shopName    = shopName;
    if (phone)       seller.phone       = phone;
    if (gstNumber)   seller.gstNumber   = gstNumber;
    if (description) seller.description = description;
    if (categories)  seller.categories  = categories;
    if (street || city || state || pincode) {
      seller.address = {
        street:  street  || seller.address.street,
        city:    city    || seller.address.city,
        state:   state   || seller.address.state,
        pincode: pincode || seller.address.pincode,
      };
    }

    await seller.save();
    res.json({ success: true, seller });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── GET /api/sellers/dashboard ────────────────────────────────
// Seller dashboard stats
router.get('/dashboard', protect, async (req, res) => {
  try {
    const seller = await Seller.findOne({ user: req.user._id });
    if (!seller) return res.status(404).json({ success: false, message: 'Seller not found' });
    if (seller.status !== 'approved') {
      return res.status(403).json({ success: false, message: `Your account is ${seller.status}. Please wait for admin approval.` });
    }

    // Get seller's products
    const products = await Product.find({ seller: seller._id });
    const productIds = products.map(p => p._id);

    // Get orders containing seller's products
    const orders = await Order.find({
      'items.product': { $in: productIds },
    }).sort({ createdAt: -1 });

    // Calculate revenue
    let totalRevenue = 0;
    let todayRevenue = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    orders.forEach(order => {
      order.items.forEach(item => {
        if (productIds.some(id => id.toString() === item.product?.toString())) {
          const itemTotal = (item.discountedPrice || item.price) * item.quantity;
          totalRevenue += itemTotal;
          if (new Date(order.createdAt) >= today) todayRevenue += itemTotal;
        }
      });
    });

    // Monthly revenue (last 6 months)
    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd   = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      let revenue = 0;
      orders.forEach(order => {
        if (new Date(order.createdAt) >= monthStart && new Date(order.createdAt) <= monthEnd) {
          order.items.forEach(item => {
            if (productIds.some(id => id.toString() === item.product?.toString())) {
              revenue += (item.discountedPrice || item.price) * item.quantity;
            }
          });
        }
      });
      monthlyRevenue.push({
        month: date.toLocaleString('default', { month: 'short' }),
        revenue,
      });
    }

    // Top selling products
    const productSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        const pid = item.product?.toString();
        if (productIds.some(id => id.toString() === pid)) {
          if (!productSales[pid]) productSales[pid] = { quantity: 0, revenue: 0, name: item.name, image: item.image };
          productSales[pid].quantity += item.quantity;
          productSales[pid].revenue  += (item.discountedPrice || item.price) * item.quantity;
        }
      });
    });
    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // Update seller stats
    seller.totalProducts = products.length;
    seller.totalOrders   = orders.length;
    seller.totalRevenue  = totalRevenue;
    await seller.save();

    res.json({
      success: true,
      stats: {
        totalProducts:    products.length,
        totalOrders:      orders.length,
        totalRevenue:     totalRevenue.toFixed(0),
        todayRevenue:     todayRevenue.toFixed(0),
        pendingOrders:    orders.filter(o => o.status === 'pending' || o.status === 'confirmed').length,
        deliveredOrders:  orders.filter(o => o.status === 'delivered').length,
        outOfStockCount:  products.filter(p => p.stock === 0).length,
        monthlyRevenue,
        topProducts,
      },
      recentOrders: orders.slice(0, 10),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/sellers/products ─────────────────────────────────
// Get seller's own products
router.get('/products', protect, async (req, res) => {
  try {
    const seller = await Seller.findOne({ user: req.user._id });
    if (!seller) return res.status(404).json({ success: false, message: 'Seller not found' });

    const products = await Product.find({ seller: seller._id }).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── POST /api/sellers/products ────────────────────────────────
// Seller adds a product
router.post('/products', protect, async (req, res) => {
  try {
    const seller = await Seller.findOne({ user: req.user._id });
    if (!seller) return res.status(404).json({ success: false, message: 'Seller not found' });
    if (seller.status !== 'approved') {
      return res.status(403).json({ success: false, message: 'Your seller account must be approved first' });
    }

    const product = await Product.create({ ...req.body, seller: seller._id });

    // Update seller product count
    await Seller.findByIdAndUpdate(seller._id, { $inc: { totalProducts: 1 } });

    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── PUT /api/sellers/products/:id ─────────────────────────────
// Seller updates their own product
router.put('/products/:id', protect, async (req, res) => {
  try {
    const seller = await Seller.findOne({ user: req.user._id });
    if (!seller) return res.status(404).json({ success: false, message: 'Seller not found' });

    const product = await Product.findOne({ _id: req.params.id, seller: seller._id });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found or not yours' });

    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── DELETE /api/sellers/products/:id ──────────────────────────
// Seller deletes their own product
router.delete('/products/:id', protect, async (req, res) => {
  try {
    const seller = await Seller.findOne({ user: req.user._id });
    if (!seller) return res.status(404).json({ success: false, message: 'Seller not found' });

    const product = await Product.findOneAndDelete({ _id: req.params.id, seller: seller._id });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found or not yours' });

    await Seller.findByIdAndUpdate(seller._id, { $inc: { totalProducts: -1 } });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/sellers/orders ───────────────────────────────────
// Seller sees orders containing their products
router.get('/orders', protect, async (req, res) => {
  try {
    const seller = await Seller.findOne({ user: req.user._id });
    if (!seller) return res.status(404).json({ success: false, message: 'Seller not found' });

    const products  = await Product.find({ seller: seller._id });
    const productIds = products.map(p => p._id);

    const orders = await Order.find({ 'items.product': { $in: productIds } })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(orders);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── ADMIN: GET /api/sellers/admin/all ─────────────────────────
router.get('/admin/all', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const sellers = await Seller.find(filter)
      .populate('user', 'name email phone createdAt')
      .sort({ createdAt: -1 });
    res.json(sellers);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── ADMIN: PATCH /api/sellers/admin/:id/status ────────────────
router.patch('/admin/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const update = { status };
    if (status === 'approved') update.approvedAt = new Date();
    if (status === 'rejected' && rejectionReason) update.rejectionReason = rejectionReason;

    const seller = await Seller.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!seller) return res.status(404).json({ success: false, message: 'Seller not found' });

    // Update user role if approved
    if (status === 'approved') {
      await User.findByIdAndUpdate(seller.user, { role: 'seller' });
    }

    res.json({ success: true, seller });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
