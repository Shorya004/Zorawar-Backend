const express = require('express');
const router  = express.Router();
const Order   = require('../models/order');
const Product = require('../models/product');
const Cart    = require('../models/cart');
const { protect, adminOnly } = require('../middleware/auth');
const { sendOrderConfirmation, sendShippingUpdate } = require('../config/email');

// ── POST /api/orders — Place Order ───────────────
router.post('/', protect, async (req, res) => {
  try {
    const { items, shipping, payment, coupon, subtotal, shippingFee, gst, discount, total } = req.body;

    if (!items || items.length === 0)
      return res.status(400).json({ success: false, message: 'No items in order' });

    // Verify stock
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ success: false, message: `Product not found: ${item.name}` });
      if (product.stock < item.quantity) return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}` });
    }

    const order = await Order.create({
      user: req.user.id,
      items, shipping,
      payment: { method: payment.method, status: 'pending' },
      coupon, subtotal, shippingFee, gst, discount, total,
      statusHistory: [{ status: 'placed', message: 'Order placed successfully' }]
    });

    // Reduce stock
    for (const item of items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, sold: item.quantity }
      });
    }

    // Clear cart
    await Cart.findOneAndUpdate({ user: req.user.id }, { items: [], coupon: null });

    // Send confirmation email
    sendOrderConfirmation(req.user, order).catch(console.error);

    const populated = await Order.findById(order._id)
      .populate('user', 'firstName lastName email');
    res.status(201).json({ success: true, order: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/orders/my — User Orders ─────────────
router.get('/my', protect, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = { user: req.user.id };
    if (status) query.status = status;

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Order.countDocuments(query);
    res.json({ success: true, orders, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/orders/:id ───────────────────────────
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product', 'name images emoji');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── PUT /api/orders/:id/cancel ────────────────────
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user.id)
      return res.status(403).json({ success: false, message: 'Not authorized' });
    if (!['placed', 'confirmed'].includes(order.status))
      return res.status(400).json({ success: false, message: 'Cannot cancel order in this status' });

    order.status       = 'cancelled';
    order.cancelledAt  = Date.now();
    order.cancelReason = req.body.reason || 'Cancelled by user';
    order.statusHistory.push({ status: 'cancelled', message: order.cancelReason });

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, sold: -item.quantity }
      });
    }

    await order.save();
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── PUT /api/orders/:id/status — Admin ───────────
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status, trackingNumber, courier, message } = req.body;
    const order = await Order.findById(req.params.id)
      .populate('user', 'firstName email');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    order.status = status;
    if (trackingNumber) order.trackingNumber = trackingNumber;
    if (courier)        order.courier        = courier;
    if (status === 'delivered') order.deliveredAt = Date.now();
    order.statusHistory.push({ status, message: message || `Order ${status}` });
    await order.save();

    if (status === 'shipped') sendShippingUpdate(order.user, order).catch(console.error);

    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/orders — Admin: All Orders ──────────
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const query = {};
    if (status) query.status = status;
    if (search) query.orderNumber = { $regex: search, $options: 'i' };

    const orders = await Order.find(query)
      .populate('user', 'firstName lastName email phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Order.countDocuments(query);
    res.json({ success: true, orders, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;