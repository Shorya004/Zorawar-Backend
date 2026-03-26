const express   = require('express');
const router    = express.Router();
const crypto    = require('crypto');
const Razorpay  = require('razorpay');
const Order     = require('../models/order');
const { protect } = require('../middleware/auth');

const razorpay = new Razorpay({
  key_id:     process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// ── GET /api/payment/config ───────────────────────
router.get('/config', (req, res) => {
  res.json({ success: true, key: process.env.RAZORPAY_KEY_ID });
});

// ── POST /api/payment/create-order ───────────────
router.post('/create-order', protect, async (req, res) => {
  try {
    const { amount } = req.body;
    const options = {
      amount:   Math.round(amount * 100),
      currency: 'INR',
      receipt:  `zorawar_${Date.now()}`,
      notes:    { userId: req.user.id }
    };
    const order = await razorpay.orders.create(options);
    res.json({
      success:  true,
      orderId:  order.id,
      amount:   order.amount,
      currency: order.currency,
      key:      process.env.RAZORPAY_KEY_ID
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/payment/verify ──────────────────────
router.post('/verify', protect, async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

    // Verify signature
    const body     = razorpayOrderId + '|' + razorpayPaymentId;
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expected !== razorpaySignature) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    // Update order as paid
    const order = await Order.findByIdAndUpdate(orderId, {
      'payment.razorpayOrderId':   razorpayOrderId,
      'payment.razorpayPaymentId': razorpayPaymentId,
      'payment.razorpaySignature': razorpaySignature,
      'payment.status':            'paid',
      'payment.paidAt':            Date.now(),
      status: 'confirmed',
      $push: {
        statusHistory: {
          status:  'confirmed',
          message: 'Payment received, order confirmed'
        }
      }
    }, { new: true });

    res.json({ success: true, message: 'Payment verified', order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/payment/refund ──────────────────────
router.post('/refund', protect, async (req, res) => {
  try {
    const { paymentId, amount } = req.body;
    const refund = await razorpay.payments.refund(paymentId, {
      amount: Math.round(amount * 100)
    });
    res.json({ success: true, refund });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;