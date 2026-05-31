// backend/routes/stats.js — REAL stats for homepage & admin
const express = require('express');
const User    = require('../models/User');
const Product = require('../models/Product');
const Order   = require('../models/Order');
const Seller  = require('../models/Seller');

const router = express.Router();

// GET /api/stats/public — shown on homepage (real numbers)
router.get('/public', async (req, res) => {
  try {
    const [totalProducts, totalUsers, totalOrders, totalSellers] = await Promise.all([
      Product.countDocuments({ isAvailable: true }),
      User.countDocuments({ isActive: true }),
      Order.countDocuments({ status: 'delivered' }),
      Seller.countDocuments({ status: 'approved' }),
    ]);

    res.json({ totalProducts, totalUsers, totalOrders, totalSellers });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/stats/admin — full stats for admin dashboard
router.get('/admin', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      totalUsers, totalProducts, totalSellers,
      totalOrders, pendingOrders, deliveredOrders,
      todayOrders, monthOrders, pendingSellers,
    ] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Seller.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ status: 'pending' }),
      Order.countDocuments({ status: 'delivered' }),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.countDocuments({ createdAt: { $gte: monthStart } }),
      Seller.countDocuments({ status: 'pending' }),
    ]);

    // Revenue calculation
    const revenueData = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]);
    const todayRevenueData = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' }, createdAt: { $gte: today } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]);
    const monthRevenueData = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' }, createdAt: { $gte: monthStart } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]);

    // Recent 7 days orders chart
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date(today);
      day.setDate(day.getDate() - i);
      const nextDay = new Date(day);
      nextDay.setDate(nextDay.getDate() + 1);
      const count = await Order.countDocuments({ createdAt: { $gte: day, $lt: nextDay } });
      last7Days.push({
        date: day.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }),
        orders: count,
      });
    }

    res.json({
      totalUsers, totalProducts, totalSellers,
      totalOrders, pendingOrders, deliveredOrders,
      todayOrders, monthOrders, pendingSellers,
      totalRevenue:  revenueData[0]?.total || 0,
      todayRevenue:  todayRevenueData[0]?.total || 0,
      monthRevenue:  monthRevenueData[0]?.total || 0,
      last7Days,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
