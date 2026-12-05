const nodemailer = require('nodemailer');

const isEmailConfigured = () =>
  Boolean(
    process.env.EMAIL_USER &&
      process.env.EMAIL_PASSWORD &&
      !process.env.EMAIL_USER.startsWith('your_')
  );

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;
  if (!isEmailConfigured()) return null;

  transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
  return transporter;
};

const sendEmail = async ({ to, subject, html, text }) => {
  const tx = getTransporter();
  if (!tx) {
    // Email credentials not configured in environment; log safely in non-production without pretending delivery.
    if (process.env.NODE_ENV !== 'test') {
      console.warn(`[Email skipped - SMTP not configured] To: ${to} | Subject: ${subject}`);
    }
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
  }

  const info = await tx.sendMail({
    from: `"WedVibe Matrimony" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text,
    html,
  });
  return { sent: true, messageId: info.messageId };
};

module.exports = { sendEmail, isEmailConfigured };
