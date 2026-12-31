import jwt from 'jsonwebtoken';
import { env, isMongoConfigured } from '../config/env.js';
import { Admin } from '../models/Admin.js';

export function signAdminToken(admin) {
  if (!env.jwtSecret || env.jwtSecret.length < 16) {
    throw new Error('JWT_SECRET must be set to a secure random string in server/.env.');
  }
  return jwt.sign(
    {
      sub: admin._id.toString(),
      username: admin.username,
      role: admin.role
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function setAuthCookie(res, token) {
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: 'lax',
    maxAge: 12 * 60 * 60 * 1000, // 12 hours
    path: '/'
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: 'lax',
    path: '/'
  });
}

function extractToken(req) {
  const cookieToken = req.cookies?.[env.cookieName];
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export async function requireAdmin(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }

    if (!isMongoConfigured()) {
      return res.status(503).json({
        error: 'MongoDB Atlas is not connected yet. Configure MONGODB_URI in server/.env.'
      });
    }

    const payload = jwt.verify(token, env.jwtSecret);
    if (!payload?.sub || payload.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const admin = await Admin.findById(payload.sub).select('name username role lastLoginAt');
    if (!admin) {
      clearAuthCookie(res);
      return res.status(401).json({ error: 'Session is no longer valid. Please sign in again.' });
    }

    req.admin = admin;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      clearAuthCookie(res);
      return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
    }
    next(err);
  }
}
