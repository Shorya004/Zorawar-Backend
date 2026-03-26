const express    = require('express');
const router     = express.Router();
const Contact    = require('../models/contact');
const nodemailer = require('nodemailer');
const { protect, adminOnly } = require('../middleware/auth');

// ── POST /api/contact ─────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email and message are required' });
    }

    const contact = await Contact.create({ name, email, phone, subject, message });

    // Notify admin
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    await transporter.sendMail({
      from:    process.env.EMAIL_FROM,
      to:      process.env.ADMIN_EMAIL,
      subject: `New Contact Message — ${subject || 'General Enquiry'}`,
      html:    `
        <p><strong>From:</strong> ${name} (${email})</p>
        <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
        <p><strong>Subject:</strong> ${subject || 'N/A'}</p>
        <p><strong>Message:</strong><br>${message}</p>
      `
    }).catch(console.error);

    res.status(201).json({
      success: true,
      message: 'Message sent successfully! We will reply within 24 hours.',
      contact
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/contact — Admin ──────────────────────
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    const contacts = await Contact.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Contact.countDocuments(query);
    res.json({ success: true, contacts, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── PUT /api/contact/:id/reply — Admin ───────────
router.put('/:id/reply', protect, adminOnly, async (req, res) => {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      {
        status:    'replied',
        reply:     req.body.reply,
        repliedAt: Date.now()
      },
      { new: true }
    );
    if (!contact) return res.status(404).json({ success: false, message: 'Message not found' });
    res.json({ success: true, contact });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── DELETE /api/contact/:id — Admin ──────────────
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Contact.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Contact deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;