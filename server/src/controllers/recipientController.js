import { z } from 'zod';
import { Recipient, ALLOWED_TEMPLATES } from '../models/Recipient.js';
import { getOrCreateGreetingConfig } from '../models/GreetingConfig.js';
import { Visit } from '../models/Visit.js';
import { generateUniqueSlug } from '../utils/slug.js';
import { escapeRegex } from '../middleware/sanitize.js';
import { env, isCloudinaryConfigured } from '../config/env.js';
import { getCloudinary } from '../config/cloudinary.js';

const recipientCreateSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(120, 'Full name cannot exceed 120 characters'),
  designation: z.string().trim().max(120, 'Designation cannot exceed 120 characters').optional().default(''),
  organisation: z.string().trim().max(160, 'Organisation cannot exceed 160 characters').optional().default(''),
  photoUrl: z
    .string()
    .trim()
    .max(600)
    .optional()
    .default('')
    .refine(
      (val) => !val || /^https?:\/\//i.test(val),
      'Photo URL must be a valid HTTP/HTTPS URL.'
    ),
  photoPublicId: z.string().trim().max(300).optional().default(''),
  message: z.string().trim().max(2000, 'Personalised message cannot exceed 2000 characters').optional().default(''),
  templateId: z.enum(ALLOWED_TEMPLATES).optional(),
  status: z.enum(['active', 'disabled']).optional().default('active')
});

const recipientUpdateSchema = recipientCreateSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  'No fields provided for update.'
);

function serializeRecipient(doc) {
  return {
    id: doc._id.toString(),
    fullName: doc.fullName,
    designation: doc.designation || '',
    organisation: doc.organisation || '',
    photoUrl: doc.photoUrl || '',
    photoPublicId: doc.photoPublicId || '',
    message: doc.message || '',
    slug: doc.slug,
    greetingUrl: `${env.publicSiteUrl}/greetings/${doc.slug}`,
    status: doc.status,
    templateId: doc.templateId,
    viewCount: doc.viewCount || 0,
    uniqueVisitorCount: doc.uniqueVisitorCount || 0,
    lastViewedAt: doc.lastViewedAt || null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  };
}

async function deleteCloudinaryAsset(publicId) {
  if (!publicId || !isCloudinaryConfigured()) return;
  try {
    const cloudinary = getCloudinary();
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.warn(`[Cloudinary] Could not delete asset ${publicId}:`, err.message);
  }
}

export async function listRecipients(req, res, next) {
  try {
    const search = String(req.query.search || '').trim();
    const status = String(req.query.status || '').trim();
    const templateId = String(req.query.templateId || '').trim();
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 25)));
    const sortBy = String(req.query.sort || 'createdAt');

    const filter = {};
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ fullName: rx }, { designation: rx }, { organisation: rx }, { slug: rx }];
    }
    if (status === 'active' || status === 'disabled') {
      filter.status = status;
    }
    if (ALLOWED_TEMPLATES.includes(templateId)) {
      filter.templateId = templateId;
    }

    let sortObj = { createdAt: -1 };
    if (sortBy === 'name') sortObj = { fullName: 1 };
    else if (sortBy === 'views') sortObj = { viewCount: -1, createdAt: -1 };
    else if (sortBy === 'recentView') sortObj = { lastViewedAt: -1, createdAt: -1 };

    const [items, total] = await Promise.all([
      Recipient.find(filter)
        .sort(sortObj)
        .skip((page - 1) * limit)
        .limit(limit),
      Recipient.countDocuments(filter)
    ]);

    return res.json({
      items: items.map(serializeRecipient),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit))
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function getRecipient(req, res, next) {
  try {
    const recipient = await Recipient.findById(req.params.id);
    if (!recipient) {
      return res.status(404).json({ error: 'Recipient not found.' });
    }
    return res.json({ recipient: serializeRecipient(recipient) });
  } catch (err) {
    next(err);
  }
}

export async function createRecipient(req, res, next) {
  try {
    const parsed = recipientCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid recipient data.' });
    }

    const config = await getOrCreateGreetingConfig();
    const slug = await generateUniqueSlug(Recipient, parsed.data.fullName);

    const recipient = await Recipient.create({
      fullName: parsed.data.fullName,
      designation: parsed.data.designation,
      organisation: parsed.data.organisation,
      photoUrl: parsed.data.photoUrl,
      photoPublicId: parsed.data.photoPublicId,
      message: parsed.data.message,
      templateId: parsed.data.templateId || config.defaultTemplateId || 'editorial-ivory',
      status: parsed.data.status || 'active',
      slug
    });

    return res.status(201).json({ recipient: serializeRecipient(recipient) });
  } catch (err) {
    next(err);
  }
}

export async function updateRecipient(req, res, next) {
  try {
    const parsed = recipientUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update data.' });
    }

    const existing = await Recipient.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Recipient not found.' });
    }

    // If photograph is replaced or cleared, delete the old Cloudinary asset safely
    const previousPublicId = existing.photoPublicId;
    const nextPublicId = parsed.data.photoPublicId !== undefined ? parsed.data.photoPublicId : previousPublicId;
    if (previousPublicId && previousPublicId !== nextPublicId) {
      await deleteCloudinaryAsset(previousPublicId);
    }

    Object.assign(existing, parsed.data);
    await existing.save();

    return res.json({ recipient: serializeRecipient(existing) });
  } catch (err) {
    next(err);
  }
}

export async function toggleRecipientStatus(req, res, next) {
  try {
    const existing = await Recipient.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Recipient not found.' });
    }

    const desiredStatus = req.body?.status;
    if (desiredStatus === 'active' || desiredStatus === 'disabled') {
      existing.status = desiredStatus;
    } else {
      existing.status = existing.status === 'active' ? 'disabled' : 'active';
    }
    await existing.save();

    return res.json({ recipient: serializeRecipient(existing) });
  } catch (err) {
    next(err);
  }
}

export async function regenerateRecipientSlug(req, res, next) {
  try {
    const existing = await Recipient.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Recipient not found.' });
    }

    const newSlug = await generateUniqueSlug(Recipient, existing.fullName);
    existing.slug = newSlug;
    await existing.save();

    // Update slug reference on historical visits so analytics remain linked
    await Visit.updateMany({ recipientId: existing._id }, { $set: { slug: newSlug } });

    return res.json({ recipient: serializeRecipient(existing) });
  } catch (err) {
    next(err);
  }
}

export async function deleteRecipient(req, res, next) {
  try {
    const existing = await Recipient.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Recipient not found.' });
    }

    if (existing.photoPublicId) {
      await deleteCloudinaryAsset(existing.photoPublicId);
    }

    await Promise.all([
      Visit.deleteMany({ recipientId: existing._id }),
      Recipient.deleteOne({ _id: existing._id })
    ]);

    return res.json({ message: 'Recipient deleted successfully.' });
  } catch (err) {
    next(err);
  }
}
