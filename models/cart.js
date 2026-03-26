const mongoose = require('mongoose');

const CartItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:     String,
  emoji:    String,
  price:    Number,
  image:    String,
  quantity: { type: Number, required: true, min: 1, default: 1 },
  metal:    String,
  size:     String
});

const CartSchema = new mongoose.Schema({
  user:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items:  [CartItemSchema],
  coupon: { code: String, discount: Number }
}, { timestamps: true });

// ── VIRTUAL SUBTOTAL ──────────────────────────────
CartSchema.virtual('subtotal').get(function() {
  return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
});

// ── VIRTUAL TOTAL ITEMS ───────────────────────────
CartSchema.virtual('totalItems').get(function() {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

module.exports = mongoose.model('Cart', CartSchema);