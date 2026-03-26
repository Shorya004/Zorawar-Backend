const express = require('express');
const router  = express.Router();
const Order   = require('../models/order');
const Product = require('../models/product');
const User    = require('../models/users');
const Contact = require('../models/contact');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

// ── GET /api/admin/dashboard ──────────────────────
router.get('/dashboard', async (req, res) => {
  try {
    const now       = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    const [
      totalOrders, totalUsers, totalProducts,
      newContactsCount, pendingOrders,
      thisMonthOrders, lastMonthOrders,
      thisMonthRevenue, lastMonthRevenue
    ] = await Promise.all([
      Order.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Product.countDocuments({ isActive: true }),
      Contact.countDocuments({ status: 'new' }),
      Order.countDocuments({ status: { $in: ['placed', 'confirmed', 'processing'] } }),
      Order.countDocuments({ createdAt: { $gte: thisMonth } }),
      Order.countDocuments({ createdAt: { $gte: lastMonth, $lte: lastMonthEnd } }),
      Order.aggregate([
        { $match: { createdAt: { $gte: thisMonth }, 'payment.status': 'paid' } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: lastMonth, $lte: lastMonthEnd }, 'payment.status': 'paid' } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ])
    ]);

    const thisRev = thisMonthRevenue[0]?.total || 0;
    const lastRev = lastMonthRevenue[0]?.total || 0;

    // Recent orders
    const recentOrders = await Order.find()
      .populate('user', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(8);

    // Top products
    const topProducts = await Product.find({ isActive: true })
      .sort({ sold: -1 })
      .limit(5)
      .select('name emoji sold price category');

    // Revenue by month last 6 months
    const revenueByMonth = await Order.aggregate([
      {
        $match: {
          'payment.status': 'paid',
          createdAt: { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) }
        }
      },
      {
        $group: {
          _id: {
            year:  { $year:  '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$total' },
          orders:  { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Orders by status
    const ordersByStatus = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Low stock products
    const lowStock = await Product.find({ stock: { $lte: 5 }, isActive: true })
      .select('name emoji stock category')
      .limit(10);

    res.json({
      success: true,
      stats: {
        totalOrders, totalUsers, totalProducts,
        newContactsCount, pendingOrders,
        thisMonthOrders, lastMonthOrders,
        thisMonthRevenue:  thisRev,
        lastMonthRevenue:  lastRev,
        revenueGrowth: lastRev ? (((thisRev - lastRev) / lastRev) * 100).toFixed(1) : 100,
        orderGrowth:   lastMonthOrders ? (((thisMonthOrders - lastMonthOrders) / lastMonthOrders) * 100).toFixed(1) : 100
      },
      recentOrders,
      topProducts,
      revenueByMonth,
      ordersByStatus,
      lowStock
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/admin/analytics ──────────────────────
router.get('/analytics', async (req, res) => {
  try {
    const { from, to } = req.query;
    const start = from ? new Date(from) : new Date(new Date().setDate(new Date().getDate() - 30));
    const end   = to   ? new Date(to)   : new Date();

    const dailyRevenue = await Order.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end }, 'payment.status': 'paid' } },
      {
        $group: {
          _id:     { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders:  { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const topCustomers = await Order.aggregate([
      { $match: { 'payment.status': 'paid' } },
      { $group: { _id: '$user', totalSpent: { $sum: '$total' }, orderCount: { $sum: 1 } } },
      { $sort: { totalSpent: -1 } },
      { $limit: 10 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      {
        $project: {
          totalSpent: 1, orderCount: 1,
          'user.firstName': 1,
          'user.lastName':  1,
          'user.email':     1
        }
      }
    ]);

    res.json({ success: true, dailyRevenue, topCustomers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/admin/summary ────────────────────────
router.get('/summary', async (req, res) => {
  try {
    const totalRevenue = await Order.aggregate([
      { $match: { 'payment.status': 'paid' } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);

    res.json({
      success: true,
      totalRevenue:  totalRevenue[0]?.total || 0,
      totalOrders:   await Order.countDocuments(),
      totalUsers:    await User.countDocuments({ role: 'user' }),
      totalProducts: await Product.countDocuments({ isActive: true })
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;