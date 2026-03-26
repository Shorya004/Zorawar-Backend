const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const crypto   = require('crypto');

const AddressSchema = new mongoose.Schema({
  name:       { type: String, required: true },
  phone:      { type: String, required: true },
  line1:      { type: String, required: true },
  line2:      { type: String },
  city:       { type: String, required: true },
  state:      { type: String, required: true },
  pincode:    { type: String, required: true },
  isDefault:  { type: Boolean, default: false }
});

const UserSchema = new mongoose.Schema({
  firstName:  { type: String, required: [true, 'First name is required'], trim: true },
  lastName:   { type: String, required: [true, 'Last name is required'], trim: true },
  email:      { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Invalid email'] },
  phone:      { type: String, trim: true },
  password:   { type: String, required: [true, 'Password is required'], minlength: 6, select: false },
  role:       { type: String, enum: ['user', 'admin'], default: 'user' },
  avatar:     { type: String, default: '' },
  addresses:  [AddressSchema],
  dob:        { type: Date },
  isVerified: { type: Boolean, default: false },
  isActive:   { type: Boolean, default: true },
  wishlist:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  resetPasswordToken:   String,
  resetPasswordExpire:  Date,
  emailVerifyToken:     String,
  emailVerifyExpire:    Date,
  lastLogin:  { type: Date },
  notifications: {
    email:     { type: Boolean, default: true },
    sms:       { type: Boolean, default: true },
    whatsapp:  { type: Boolean, default: false }
  }
}, { timestamps: true });

// ── HASH PASSWORD ────────────────────────────────
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// ── MATCH PASSWORD ───────────────────────────────
UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// ── GENERATE JWT ─────────────────────────────────
UserSchema.methods.getSignedJwtToken = function() {
  return jwt.sign({ id: this._id, role: this.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// ── RESET PASSWORD TOKEN ─────────────────────────
UserSchema.methods.getResetPasswordToken = function() {
  const resetToken = crypto.randomBytes(20).toString('hex');
  this.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
  return resetToken;
};

// ── EMAIL VERIFY TOKEN ───────────────────────────
UserSchema.methods.getEmailVerifyToken = function() {
  const token = crypto.randomBytes(20).toString('hex');
  this.emailVerifyToken = crypto.createHash('sha256').update(token).digest('hex');
  this.emailVerifyExpire = Date.now() + 24 * 60 * 60 * 1000;
  return token;
};

// ── VIRTUAL FULL NAME ────────────────────────────
UserSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model('User', UserSchema);