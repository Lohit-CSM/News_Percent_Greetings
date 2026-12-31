import crypto from 'crypto';
import { Recipient } from '../models/Recipient.js';
import { getOrCreateGreetingConfig } from '../models/GreetingConfig.js';
import { Visit } from '../models/Visit.js';
import { buildResponsivePhotoUrls } from '../config/cloudinary.js';
import { env, isMongoConfigured } from '../config/env.js';
import { isValidSlug } from '../utils/slug.js';

function detectDeviceType(userAgent) {
  const ua = String(userAgent || '').toLowerCase();
  if (!ua) return 'unknown';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) return 'tablet';
  if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) return 'mobile';
  return 'desktop';
}

function extractReferrerHost(referrer) {
  if (!referrer) return '';
  try {
    const parsed = new URL(referrer);
    return parsed.hostname.slice(0, 120);
  } catch {
    return '';
  }
}

function buildVisitorHash(req) {
  // Anonymous salted hash combining truncated network hint + user-agent.
  // Raw IP address is never persisted in MongoDB.
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const rawIp = forwarded || req.ip || 'unknown';
  const ua = String(req.headers['user-agent'] || '').slice(0, 200);
  return crypto
    .createHash('sha256')
    .update(`${env.analyticsSalt}:${rawIp}:${ua}`)
    .digest('hex')
    .slice(0, 32);
}

/**
 * Fetches public greeting data by unique slug.
 * Never exposes internal IDs, photoPublicId, admin metadata, or other recipients.
 */
export async function getPublicGreeting(req, res, next) {
  try {
    if (!isMongoConfigured()) {
      return res.status(503).json({
        error: 'Database is not connected yet. Add MONGODB_URI in server/.env to enable personalised links.',
        code: 'DB_UNCONFIGURED'
      });
    }
    const slug = String(req.params.slug || '').toLowerCase().trim();
    if (!isValidSlug(slug)) {
      return res.status(404).json({ error: 'Greeting link not found.', code: 'NOT_FOUND' });
    }

    const [recipient, config] = await Promise.all([
      Recipient.findOne({ slug }).select(
        'fullName designation organisation photoUrl photoPublicId message slug status templateId'
      ),
      getOrCreateGreetingConfig()
    ]);

    if (!recipient) {
      return res.status(404).json({
        error: 'This personalised greeting link could not be found.',
        code: 'NOT_FOUND'
      });
    }

    if (recipient.status === 'disabled') {
      return res.status(410).json({
        error: 'This greeting link is currently unavailable.',
        code: 'DISABLED'
      });
    }

    // Track visit unless explicitly flagged as admin preview
    const isPreview = req.query.preview === '1';
    if (!isPreview) {
      const visitorHash = buildVisitorHash(req);
      const existingUnique = await Visit.exists({
        recipientId: recipient._id,
        visitorHash
      });

      const deviceType = detectDeviceType(req.headers['user-agent']);
      const referrerHost = extractReferrerHost(req.headers.referer);

      // Fire-and-update atomically without delaying response unnecessarily
      await Promise.all([
        Visit.create({
          recipientId: recipient._id,
          slug: recipient.slug,
          visitorHash,
          deviceType,
          referrerHost,
          visitedAt: new Date()
        }),
        Recipient.updateOne(
          { _id: recipient._id },
          {
            $inc: {
              viewCount: 1,
              uniqueVisitorCount: existingUnique ? 0 : 1
            },
            $set: { lastViewedAt: new Date() }
          }
        )
      ]);
    }

    const photo = buildResponsivePhotoUrls(recipient.photoPublicId, recipient.photoUrl);

    return res.json({
      greeting: {
        slug: recipient.slug,
        shareUrl: `${env.publicSiteUrl}/greetings/${recipient.slug}`,
        fullName: recipient.fullName,
        designation: recipient.designation || '',
        organisation: recipient.organisation || '',
        photoUrl: photo.url,
        photoMobileUrl: photo.mobileUrl,
        photoDesktopUrl: photo.desktopUrl,
        photoOgUrl: photo.ogUrl,
        message: recipient.message && recipient.message.trim()
          ? recipient.message
          : config.defaultMessage,
        isCustomMessage: Boolean(recipient.message && recipient.message.trim()),
        templateId: recipient.templateId || config.defaultTemplateId || 'editorial-ivory',
        brand: {
          yearLabel: config.yearLabel,
          headline: config.headline,
          salutationPrefix: config.salutationPrefix,
          closingLabel: config.closingLabel,
          senderName: config.senderName,
          tagline: config.tagline
        }
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Exposes non-sensitive public brand greeting config for the landing page.
 */
export async function getPublicBrandConfig(_req, res, next) {
  try {
    if (!isMongoConfigured()) {
      return res.json({
        brand: {
          yearLabel: '2027',
          headline: 'HAPPY NEW YEAR 2027',
          salutationPrefix: 'Dear',
          defaultMessage:
            'As we welcome another year filled with opportunities, dreams and new beginnings, NewsPercent wishes you happiness, good health, success and prosperity.\n\nThank you for being a part of our journey. Your encouragement, trust and support mean a lot to us.\n\nMay 2027 bring you countless opportunities and memorable moments.',
          closingLabel: 'With warm wishes,',
          tagline: 'A Movement Against Noisy Media.',
          senderName: 'TEAM NEWSPERCENT'
        }
      });
    }
    const config = await getOrCreateGreetingConfig();
    return res.json({
      brand: {
        yearLabel: config.yearLabel,
        headline: config.headline,
        salutationPrefix: config.salutationPrefix,
        defaultMessage: config.defaultMessage,
        closingLabel: config.closingLabel,
        tagline: config.tagline,
        senderName: config.senderName
      }
    });
  } catch (err) {
    next(err);
  }
}
