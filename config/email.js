const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host:   process.env.EMAIL_HOST,
  port:   process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmail = async ({ to, subject, html }) => {
  const mailOptions = {
    from:    process.env.EMAIL_FROM,
    to,
    subject,
    html
  };
  await transporter.sendMail(mailOptions);
};

// ── BASE STYLES ───────────────────────────────────
const baseStyle = `
  font-family: 'Georgia', serif;
  background: #fff8fa;
  max-width: 600px;
  margin: 0 auto;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid #f0cdd7;
`;

const header = `
  <div style="background: linear-gradient(135deg, #c45c78, #e8889f); padding: 36px 40px; text-align: center;">
    <h1 style="color: white; font-size: 2rem; font-weight: 300; letter-spacing: 0.14em; margin: 0; text-transform: uppercase;">
      Zorawar <span style="color: #eddcbb;">✦</span>
    </h1>
    <p style="color: rgba(255,255,255,0.8); font-size: 0.82rem; margin-top: 6px; letter-spacing: 0.1em;">Fine Jewellery</p>
  </div>
`;

const footer2 = `
  <div style="background: #3a2030; padding: 24px 40px; text-align: center;">
    <p style="color: rgba(255,255,255,0.5); font-size: 0.74rem; margin: 0;">
      © 2025 Zorawar Fine Jewellery | Ludhiana, Punjab, India<br>
      <a href="mailto:hello@zorawarjewellery.com" style="color: #f9c6d5;">hello@zorawarjewellery.com</a>
    </p>
  </div>
`;

// ── WELCOME EMAIL ─────────────────────────────────
exports.sendWelcomeEmail = async (user) => {
  await sendEmail({
    to:      user.email,
    subject: '💎 Welcome to Zorawar Fine Jewellery!',
    html: `
      <div style="${baseStyle}">
        ${header}
        <div style="padding: 40px; background: white;">
          <h2 style="color: #3a2030; font-weight: 300; margin-bottom: 16px;">
            Welcome, ${user.firstName}! 🌸
          </h2>
          <p style="color: #9a7080; line-height: 1.7;">
            Thank you for joining the Zorawar family. You now have access to our
            exclusive collection of handcrafted jewellery, made with love in Ludhiana.
          </p>
          <p style="color: #9a7080; line-height: 1.7; margin-top: 12px;">
            As a new member, enjoy <strong style="color: #c45c78;">10% off your first order</strong>
            with code:
            <span style="background: #fde8ee; color: #c45c78; padding: 4px 12px; border-radius: 50px; font-weight: bold;">
              WELCOME10
            </span>
          </p>
          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.FRONTEND_URL}/shop"
               style="background: #c45c78; color: white; padding: 14px 32px; border-radius: 50px;
                      text-decoration: none; font-size: 0.82rem; letter-spacing: 0.12em; text-transform: uppercase;">
              Shop Now
            </a>
          </div>
        </div>
        ${footer2}
      </div>
    `
  });
};

// ── ORDER CONFIRMATION EMAIL ──────────────────────
exports.sendOrderConfirmation = async (user, order) => {
  const itemsHtml = order.items.map(item => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #f0cdd7;">
        ${item.emoji || '💍'} ${item.name}
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #f0cdd7; text-align: center;">
        ${item.quantity}
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #f0cdd7; text-align: right; color: #c45c78; font-weight: bold;">
        ₹${(item.price * item.quantity).toLocaleString('en-IN')}
      </td>
    </tr>
  `).join('');

  await sendEmail({
    to:      user.email,
    subject: `✅ Order Confirmed — ${order.orderNumber}`,
    html: `
      <div style="${baseStyle}">
        ${header}
        <div style="padding: 40px; background: white;">
          <h2 style="color: #3a2030; font-weight: 300;">Order Confirmed! 🎉</h2>
          <p style="color: #9a7080;">
            Hi ${user.firstName}, your order
            <strong>#${order.orderNumber}</strong> has been placed successfully.
          </p>
          <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
            <thead>
              <tr style="background: #fde8ee;">
                <th style="padding: 12px; text-align: left;">Item</th>
                <th style="padding: 12px; text-align: center;">Qty</th>
                <th style="padding: 12px; text-align: right;">Price</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          <div style="background: #fde8ee; padding: 20px; border-radius: 12px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
              <span>Subtotal</span><span>₹${order.subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
              <span>GST (3%)</span><span>₹${order.gst.toLocaleString('en-IN')}</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-weight: bold;
                        color: #c45c78; font-size: 1.1rem; border-top: 1px solid #f0cdd7;
                        padding-top: 10px; margin-top: 10px;">
              <span>Total</span><span>₹${order.total.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <p style="color: #9a7080; margin-top: 20px; font-size: 0.86rem;">
            Estimated delivery: <strong>5-7 business days</strong>
          </p>
        </div>
        ${footer2}
      </div>
    `
  });
};

// ── PASSWORD RESET EMAIL ──────────────────────────
exports.sendPasswordReset = async (user, resetUrl) => {
  await sendEmail({
    to:      user.email,
    subject: '🔐 Password Reset Request — Zorawar',
    html: `
      <div style="${baseStyle}">
        ${header}
        <div style="padding: 40px; background: white;">
          <h2 style="color: #3a2030; font-weight: 300;">Reset Your Password</h2>
          <p style="color: #9a7080; line-height: 1.7;">
            We received a request to reset your password. Click the button below.
            This link expires in <strong>10 minutes</strong>.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}"
               style="background: #c45c78; color: white; padding: 14px 32px; border-radius: 50px;
                      text-decoration: none; font-size: 0.82rem; letter-spacing: 0.12em; text-transform: uppercase;">
              Reset Password
            </a>
          </div>
          <p style="color: #9a7080; font-size: 0.82rem;">
            If you didn't request this, you can safely ignore this email.
          </p>
        </div>
        ${footer2}
      </div>
    `
  });
};

// ── SHIPPING UPDATE EMAIL ─────────────────────────
exports.sendShippingUpdate = async (user, order) => {
  await sendEmail({
    to:      user.email,
    subject: `🚚 Your Order is on its Way — ${order.orderNumber}`,
    html: `
      <div style="${baseStyle}">
        ${header}
        <div style="padding: 40px; background: white;">
          <h2 style="color: #3a2030; font-weight: 300;">Your Order is Shipped! 📦</h2>
          <p style="color: #9a7080;">
            Hi ${user.firstName}, your order
            <strong>#${order.orderNumber}</strong> has been shipped.
          </p>
          ${order.trackingNumber ? `
            <p style="color: #9a7080;">
              Tracking Number:
              <strong style="color: #c45c78;">${order.trackingNumber}</strong>
              via ${order.courier}
            </p>` : ''}
          <p style="color: #9a7080;">
            Expected delivery in 2-3 business days. 🌸
          </p>
        </div>
        ${footer2}
      </div>
    `
  });
};