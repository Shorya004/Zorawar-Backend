const mongoose = require('mongoose');

const CouponSchema = new mongoose.Schema({
  code:          { type: String, required: true, unique: true, uppercase: true },
  description:   String,
  type:          { type: String, enum: ['percentage', 'fixed'], required: true },
  value:         { type: Number, required: true },
  minOrderValue: { type: Number, default: 0 },
  maxDiscount:   Number,
  usageLimit:    { type: Number, default: null },
  usedCount:     { type: Number, default: 0 },
  usersUsed:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isActive:      { type: Boolean, default: true },
  expiresAt:     { type: Date, required: true }
}, { timestamps: true });

// ── IS VALID ──────────────────────────────────────
CouponSchema.methods.isValid = function(orderTotal, userId) {
  if (!this.isActive)
    return { valid: false, msg: 'Coupon is inactive' };
  if (new Date() > this.expiresAt)
    return { valid: false, msg: 'Coupon has expired' };
  if (this.usageLimit && this.usedCount >= this.usageLimit)
    return { valid: false, msg: 'Coupon usage limit reached' };
  if (orderTotal < this.minOrderValue)
    return { valid: false, msg: `Minimum order value is ₹${this.minOrderValue}` };
  if (userId && this.usersUsed.includes(userId))
    return { valid: false, msg: 'You have already used this coupon' };
  return { valid: true };
};

// ── CALCULATE DISCOUNT ────────────────────────────
CouponSchema.methods.calcDiscount = function(orderTotal) {
  let discount = this.type === 'percentage'
    ? (orderTotal * this.value) / 100
    : this.value;
  if (this.maxDiscount) discount = Math.min(discount, this.maxDiscount);
  return Math.round(discount);
};

module.exports = mongoose.model('Coupon', CouponSchema);