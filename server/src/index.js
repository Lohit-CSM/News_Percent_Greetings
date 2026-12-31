import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { env, isMongoConfigured, isCloudinaryConfigured } from './config/env.js';
import { connectDB } from './config/db.js';
import { buildResponsivePhotoUrls } from './config/cloudinary.js';
import { Recipient } from './models/Recipient.js';
import { getOrCreateGreetingConfig } from './models/GreetingConfig.js';
import { sanitizeRequest } from './middleware/sanitize.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import { injectMetaTags } from './utils/ogHtml.js';
import { isValidSlug } from './utils/slug.js';

import authRoutes from './routes/authRoutes.js';
import recipientRoutes from './routes/recipientRoutes.js';
import importRoutes from './routes/importRoutes.js';
import greetingRoutes from './routes/greetingRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import configRoutes from './routes/configRoutes.js';
import agentRoutes from './routes/agentRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust reverse proxy (Hostinger / LiteSpeed / Nginx) for accurate rate limiting & HTTPS cookies
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com'],
        connectSrc: ["'self'", env.clientOrigin, env.publicSiteUrl]
      }
    }
  })
);

app.use(compression());
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      const allowed = new Set([env.clientOrigin, env.publicSiteUrl, 'http://localhost:5173']);
      if (allowed.has(origin)) return cb(null, true);
      return cb(null, false);
    },
    credentials: true
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(sanitizeRequest);

// Agent-readiness endpoints (/robots.txt, /llms.txt, /sitemap.xml, /.well-known/mcp/server-card.json, /api/mcp)
// Registered before rate limiting & static handler so AI agents always get HTTP 200.
app.use('/', agentRoutes);

let dbConnectionError = null;

// Health endpoint for Hostinger monitoring
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'newspercent-greetings-2027',
    environment: env.nodeEnv,
    databaseConfigured: isMongoConfigured(),
    databaseConnected: Boolean(isMongoConfigured() && !dbConnectionError),
    databaseError: dbConnectionError || undefined,
    cloudinaryConfigured: isCloudinaryConfigured(),
    hasClientBuild: fs.existsSync(path.resolve(__dirname, '../../client/dist/index.html')),
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/recipients', recipientRoutes);
app.use('/api/import', importRoutes);
app.use('/api/greetings', greetingRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/config', configRoutes);

// Static Frontend (production build in ../client/dist)
const clientDistPath = path.resolve(__dirname, '../../client/dist');
const indexHtmlPath = path.join(clientDistPath, 'index.html');
const hasClientBuild = fs.existsSync(indexHtmlPath);

if (hasClientBuild) {
  app.use(
    express.static(clientDistPath, {
      index: false,
      dotfiles: 'allow',
      maxAge: '7d',
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      }
    })
  );

  const rawIndexHtml = () => fs.readFileSync(indexHtmlPath, 'utf-8');

  // Dynamic Open Graph & SEO metadata for personalised shared greeting URLs
  app.get('/greetings/:slug', async (req, res) => {
    try {
      const slug = String(req.params.slug || '').toLowerCase().trim();
      const html = rawIndexHtml();

      if (!isValidSlug(slug)) {
        return res.status(404).send(
          injectMetaTags(html, {
            title: 'Greeting Not Found | NewsPercent',
            description: 'This NewsPercent New Year 2027 greeting link could not be found.',
            image: `${env.publicSiteUrl}/og-default.svg`,
            url: `${env.publicSiteUrl}/greetings/${slug}`,
            robots: 'noindex, nofollow'
          })
        );
      }

      if (!isMongoConfigured()) {
        res.setHeader('Cache-Control', 'no-cache');
        return res.send(
          injectMetaTags(html, {
            title: 'New Year 2027 Greeting | NewsPercent',
            description: 'A personalised New Year 2027 greeting from NewsPercent.',
            image: `${env.publicSiteUrl}/og-default.svg`,
            url: `${env.publicSiteUrl}/greetings/${slug}`,
            robots: 'noindex, nofollow'
          })
        );
      }

      const [recipient, config] = await Promise.all([
        Recipient.findOne({ slug, status: 'active' }).select(
          'fullName designation organisation photoUrl photoPublicId message slug'
        ),
        getOrCreateGreetingConfig()
      ]);

      if (!recipient) {
        return res.status(404).send(
          injectMetaTags(html, {
            title: 'Greeting Unavailable | NewsPercent',
            description: 'This personalised New Year 2027 greeting link is unavailable.',
            image: `${env.publicSiteUrl}/og-default.svg`,
            url: `${env.publicSiteUrl}/greetings/${slug}`,
            robots: 'noindex, nofollow'
          })
        );
      }

      const photo = buildResponsivePhotoUrls(recipient.photoPublicId, recipient.photoUrl);
      const roleLine = [recipient.designation, recipient.organisation].filter(Boolean).join(', ');
      const description =
        roleLine
          ? `A personalised New Year 2027 greeting from NewsPercent for ${recipient.fullName} (${roleLine}).`
          : `A personalised New Year 2027 greeting from NewsPercent for ${recipient.fullName}.`;

      const rendered = injectMetaTags(html, {
        title: `Happy New Year 2027, ${recipient.fullName} | ${config.senderName}`,
        description,
        image: photo.ogUrl || `${env.publicSiteUrl}/og-default.svg`,
        url: `${env.publicSiteUrl}/greetings/${recipient.slug}`,
        robots: 'noindex, nofollow'
      });

      res.setHeader('Cache-Control', 'no-cache');
      return res.send(rendered);
    } catch (err) {
      console.error('[OG Meta Error]', err.message);
      return res.sendFile(indexHtmlPath);
    }
  });

  // Fallback for all other frontend routes (/, /admin, /admin/login, etc.)
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    const html = rawIndexHtml();
    const isAdmin = req.path.startsWith('/admin');
    const rendered = injectMetaTags(html, {
      title: isAdmin
        ? 'Admin Dashboard | NewsPercent Greetings 2027'
        : 'New Year 2027 Greetings | NewsPercent',
      description:
        'NewsPercent — A Movement Against Noisy Media. Personalised New Year 2027 greetings for our community.',
      image: `${env.publicSiteUrl}/og-default.svg`,
      url: `${env.publicSiteUrl}${req.path}`,
      robots: isAdmin ? 'noindex, nofollow' : 'index, follow'
    });
    res.setHeader('Cache-Control', 'no-cache');
    return res.send(rendered);
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  // Start listening immediately so Hostinger health checks and public pages respond
  // even while MongoDB Atlas connects (or if Atlas IP allowlist still needs updating).
  app.listen(env.port, '0.0.0.0', () => {
    console.log(`[Server] NewsPercent Greeting Platform running on port ${env.port} (${env.nodeEnv})`);
    console.log(`[Server] Public URL: ${env.publicSiteUrl}`);
    console.log(`[Server] Client dist detected: ${hasClientBuild}`);
    if (!isCloudinaryConfigured()) {
      console.warn('[Warning] Cloudinary credentials not configured yet (photo upload disabled until set).');
    }
  });

  if (isMongoConfigured()) {
    try {
      await connectDB();
      dbConnectionError = null;
    } catch (err) {
      dbConnectionError = err.message;
      console.error('[DB Connection Error]', err.message);
      console.error(
        '[Hint] Verify MONGODB_URI and allowlist Hostinger server IP (or 0.0.0.0/0) in MongoDB Atlas -> Network Access.'
      );
    }
  } else {
    console.warn(
      '[Warning] MONGODB_URI is not configured yet. Set MONGODB_URI in Hostinger Environment Variables or server/.env.'
    );
  }
}

startServer();
