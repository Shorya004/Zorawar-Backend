const express = require('express');
const router  = express.Router();
const User    = require('../models/users');
const { protect } = require('../middleware/auth');

// ── GET /api/wishlist ─────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('wishlist', 'name price originalPrice emoji images category badge rating');
    res.json({ success: true, wishlist: user.wishlist });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/wishlist/toggle/:productId ──────────
router.post('/toggle/:productId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const idx  = user.wishlist.indexOf(req.params.productId);
    let action;

    if (idx > -1) {
      user.wishlist.splice(idx, 1);
      action = 'removed';
    } else {
      user.wishlist.push(req.params.productId);
      action = 'added';
    }

    await user.save();
    res.json({ success: true, action, count: user.wishlist.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── DELETE /api/wishlist/clear ────────────────────
router.delete('/clear', protect, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { wishlist: [] });
    res.json({ success: true, message: 'Wishlist cleared' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;