const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:     { type: String, required: true },
  emoji:    String,
  image:    String,
  price:    { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  metal:    String,
  size:     String
});

const ShippingSchema = new mongoose.Schema({
  name:    { type: String, required: true },
  phone:   { type: String, required: true },
  line1:   { type: String, required: true },
  line2:   String,
  city:    { type: String, required: true },
  state:   { type: String, required: true },
  pincode: { type: String, required: true }
});

const PaymentSchema = new mongoose.Schema({
  method:            { type: String, enum: ['razorpay', 'cod', 'upi', 'card', 'netbanking'], required: true },
  razorpayOrderId:   String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  status:            { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  paidAt:            Date
});

const OrderSchema = new mongoose.Schema({
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderNumber:  { type: String, unique: true },
  items:        [OrderItemSchema],
  shipping:     ShippingSchema,
  payment:      PaymentSchema,
  coupon:       { code: String, discount: Number },
  subtotal:     { type: Number, required: true },
  shippingFee:  { type: Number, default: 0 },
  gst:          { type: Number, default: 0 },
  discount:     { type: Number, default: 0 },
  total:        { type: Number, required: true },
  status: {
    type: String,
    enum: ['placed', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'refunded'],
    default: 'placed'
  },
  trackingNumber: String,
  courier:        String,
  notes:          String,
  statusHistory: [{
    status:    String,
    message:   String,
    updatedAt: { type: Date, default: Date.now }
  }],
  deliveredAt:  Date,
  cancelledAt:  Date,
  cancelReason: String
}, { timestamps: true });

// ── AUTO ORDER NUMBER ─────────────────────────────
OrderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = `ZW-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Order', OrderSchema);