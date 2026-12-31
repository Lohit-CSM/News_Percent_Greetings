import { getCloudinary, buildResponsivePhotoUrls } from '../config/cloudinary.js';
import { env, isCloudinaryConfigured } from '../config/env.js';
import { hasValidImageMagicBytes } from '../middleware/upload.js';

export async function uploadRecipientPhoto(req, res, next) {
  try {
    if (!isCloudinaryConfigured()) {
      return res.status(503).json({
        error:
          'Cloudinary is not configured yet. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.'
      });
    }

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: 'Please select an image file to upload.' });
    }

    if (!hasValidImageMagicBytes(req.file.buffer)) {
      return res.status(400).json({
        error: 'The uploaded file is not a valid JPG, PNG, or WebP image.'
      });
    }

    const cloudinary = getCloudinary();

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: env.cloudinary.folder,
          resource_type: 'image',
          allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
          transformation: [
            { width: 1200, height: 1500, crop: 'limit' },
            { fetch_format: 'auto', quality: 'auto' }
          ]
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });

    const responsive = buildResponsivePhotoUrls(uploadResult.public_id, uploadResult.secure_url);

    return res.status(201).json({
      photoUrl: responsive.url || uploadResult.secure_url,
      photoPublicId: uploadResult.public_id,
      responsive
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteUploadedPhoto(req, res, next) {
  try {
    const publicId = String(req.body?.photoPublicId || '').trim();
    if (!publicId) {
      return res.status(400).json({ error: 'photoPublicId is required.' });
    }
    if (!publicId.startsWith(`${env.cloudinary.folder}/`)) {
      return res.status(403).json({ error: 'Cannot delete assets outside the greetings folder.' });
    }
    if (isCloudinaryConfigured()) {
      const cloudinary = getCloudinary();
      await cloudinary.uploader.destroy(publicId);
    }
    return res.json({ message: 'Photo removed.' });
  } catch (err) {
    next(err);
  }
}
