const mongoose = require('mongoose');

const ContactSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  email:     { type: String, required: true },
  phone:     String,
  subject:   String,
  message:   { type: String, required: true },
  status:    { type: String, enum: ['new', 'read', 'replied', 'closed'], default: 'new' },
  reply:     String,
  repliedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Contact', ContactSchema);