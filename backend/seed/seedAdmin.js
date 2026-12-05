const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');

const run = async () => {
  try {
    const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || '';

    if (!email || !password || password.length < 10) {
      console.error(
        'Please set ADMIN_EMAIL and a strong ADMIN_PASSWORD (min 10 chars) in backend/.env before running seed:admin.'
      );
      process.exit(1);
    }

    await connectDB();

    const passwordHash = await bcrypt.hash(password, 12);
    const existing = await User.findOne({ email });

    if (existing) {
      existing.role = 'admin';
      existing.passwordHash = passwordHash;
      existing.isEmailVerified = true;
      existing.isActive = true;
      existing.isSuspended = false;
      await existing.save();
      console.log(`Updated existing admin user: ${email}`);
    } else {
      await User.create({
        fullName: 'WedVibe Administrator',
        email,
        passwordHash,
        role: 'admin',
        isEmailVerified: true,
        profileCompleted: true,
        isActive: true,
      });
      console.log(`Created admin user: ${email}`);
    }

    process.exit(0);
  } catch (err) {
    console.error('Admin seed failed:', err.message);
    process.exit(1);
  }
};

run();
