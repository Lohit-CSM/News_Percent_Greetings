import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Admin } from '../models/Admin.js';
import { getOrCreateGreetingConfig } from '../models/GreetingConfig.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function seed() {
  const username = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = (process.env.ADMIN_NAME || 'NewsPercent Admin').trim();

  if (!password || password.length < 10) {
    throw new Error(
      'Set ADMIN_PASSWORD (minimum 10 characters) in server/.env before running the seed script.'
    );
  }

  await connectDB();

  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await Admin.findOne({ username });

  if (existing) {
    existing.name = name;
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log(`[Seed] Updated administrator account: "${username}"`);
  } else {
    await Admin.create({
      name,
      username,
      passwordHash,
      role: 'admin'
    });
    console.log(`[Seed] Created administrator account: "${username}"`);
  }

  await getOrCreateGreetingConfig();
  console.log('[Seed] Verified default NewsPercent New Year 2027 greeting configuration.');
}

seed()
  .catch((err) => {
    console.error('[Seed Error]', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => {});
  });
