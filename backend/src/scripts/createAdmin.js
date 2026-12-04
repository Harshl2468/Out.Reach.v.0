import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';

const createAdmin = async () => {
  const name = process.env.ADMIN_NAME || 'Admin';
  const email = (process.env.ADMIN_EMAIL || 'admin@outreachhub.local').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Admin@12345';

  await connectDB();

  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = 'admin';
    existing.isActive = true;
    existing.password = await bcrypt.hash(password, 12);
    existing.name = name;
    await existing.save();
    console.log(`Updated admin: ${email}`);
  } else {
    await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 12),
      role: 'admin',
      isActive: true
    });
    console.log(`Created admin: ${email}`);
  }

  await mongoose.disconnect();
};

createAdmin().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
