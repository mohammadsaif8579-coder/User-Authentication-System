import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error('Usage: npm run make-admin -- user@example.com');
  process.exitCode = 1;
} else {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const user = await User.findOneAndUpdate(
      { email },
      { $set: { role: 'admin' } },
      { returnDocument: 'after' },
    );

    if (!user) {
      console.error(`No account found for ${email}`);
      process.exitCode = 1;
    } else {
      console.log(`Updated ${user.email}: role=${user.role}`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
