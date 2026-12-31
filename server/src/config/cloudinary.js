import { v2 as cloudinary } from 'cloudinary';
import { env, isCloudinaryConfigured } from './env.js';

let configured = false;

export function getCloudinary() {
  if (!isCloudinaryConfigured()) {
    const err = new Error(
      'Cloudinary credentials are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.'
    );
    err.statusCode = 503;
    throw err;
  }

  if (!configured) {
    cloudinary.config({
      cloud_name: env.cloudinary.cloudName,
      api_key: env.cloudinary.apiKey,
      api_secret: env.cloudinary.apiSecret,
      secure: true
    });
    configured = true;
  }

  return cloudinary;
}

/**
 * Generates responsive, automatically optimized Cloudinary delivery URLs.
 */
export function buildResponsivePhotoUrls(publicId, fallbackUrl = '') {
  if (!publicId || !isCloudinaryConfigured()) {
    return {
      url: fallbackUrl || '',
      mobileUrl: fallbackUrl || '',
      desktopUrl: fallbackUrl || '',
      ogUrl: fallbackUrl || ''
    };
  }

  const client = getCloudinary();
  return {
    url: client.url(publicId, {
      secure: true,
      transformation: [
        { width: 900, height: 1125, crop: 'fill', gravity: 'face' },
        { fetch_format: 'auto', quality: 'auto' }
      ]
    }),
    mobileUrl: client.url(publicId, {
      secure: true,
      transformation: [
        { width: 640, height: 800, crop: 'fill', gravity: 'face' },
        { fetch_format: 'auto', quality: 'auto' }
      ]
    }),
    desktopUrl: client.url(publicId, {
      secure: true,
      transformation: [
        { width: 1000, height: 1250, crop: 'fill', gravity: 'face' },
        { fetch_format: 'auto', quality: 'auto' }
      ]
    }),
    ogUrl: client.url(publicId, {
      secure: true,
      transformation: [
        { width: 1200, height: 630, crop: 'fill', gravity: 'face' },
        { fetch_format: 'jpg', quality: 'auto' }
      ]
    })
  };
}
