const express = require('express');
const router  = express.Router();
const Product = require('../models/product');
const { protect, adminOnly } = require('../middleware/auth');

// ── GET /api/reviews — Admin: All Reviews ─────────
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const products = await Product.find({ 'reviews.0': { $exists: true } })
      .select('name reviews');

    const allReviews = [];
    products.forEach(p => {
      p.reviews.forEach(r => {
        allReviews.push({
          ...r.toObject(),
          productName: p.name,
          productId:   p._id
        });
      });
    });

    allReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ success: true, reviews: allReviews, total: allReviews.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── DELETE /api/reviews/:productId/:reviewId ──────
router.delete('/:productId/:reviewId', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    product.reviews = product.reviews.filter(
      r => r._id.toString() !== req.params.reviewId
    );
    product.updateRating();
    await product.save();

    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;