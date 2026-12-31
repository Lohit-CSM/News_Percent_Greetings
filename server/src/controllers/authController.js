import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { Admin } from '../models/Admin.js';
import { signAdminToken, setAuthCookie, clearAuthCookie } from '../middleware/auth.js';
import { isMongoConfigured } from '../config/env.js';

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required').max(80),
  password: z.string().min(1, 'Password is required').max(200)
});

export async function login(req, res, next) {
  try {
    if (!isMongoConfigured()) {
      return res.status(503).json({
        error:
          'MongoDB Atlas is not connected yet. Open server/.env, replace MONGODB_URI with your real connection string, run npm --prefix newspercent-greetings run seed, and restart the server.'
      });
    }

    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid credentials.' });
    }

    const username = parsed.data.username.toLowerCase();
    const { password } = parsed.data;

    const admin = await Admin.findOne({ username }).select('+passwordHash');
    if (!admin) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signAdminToken(admin);
    setAuthCookie(res, token);

    return res.json({
      admin: {
        id: admin._id.toString(),
        name: admin.name,
        username: admin.username,
        role: admin.role,
        lastLoginAt: admin.lastLoginAt
      }
    });
  } catch (err) {
    next(err);
  }
}

export function logout(_req, res) {
  clearAuthCookie(res);
  return res.json({ message: 'Signed out successfully.' });
}

export function getMe(req, res) {
  return res.json({
    admin: {
      id: req.admin._id.toString(),
      name: req.admin.name,
      username: req.admin.username,
      role: req.admin.role,
      lastLoginAt: req.admin.lastLoginAt
    }
  });
}
