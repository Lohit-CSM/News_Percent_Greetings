import { z } from 'zod';
import {
  getOrCreateGreetingConfig,
  DEFAULT_TEMPLATES_META
} from '../models/GreetingConfig.js';
import { ALLOWED_TEMPLATES } from '../models/Recipient.js';
import { isCloudinaryConfigured } from '../config/env.js';

const configUpdateSchema = z.object({
  yearLabel: z.string().trim().min(1).max(20).optional(),
  headline: z.string().trim().min(1).max(120).optional(),
  salutationPrefix: z.string().trim().min(1).max(40).optional(),
  defaultMessage: z.string().trim().min(1, 'Default greeting message cannot be empty').max(2000).optional(),
  closingLabel: z.string().trim().min(1).max(80).optional(),
  senderName: z.string().trim().min(1).max(80).optional(),
  tagline: z.string().trim().min(1).max(140).optional(),
  defaultTemplateId: z.enum(ALLOWED_TEMPLATES).optional()
});

export async function getConfig(_req, res, next) {
  try {
    const config = await getOrCreateGreetingConfig();
    return res.json({
      config: {
        yearLabel: config.yearLabel,
        headline: config.headline,
        salutationPrefix: config.salutationPrefix,
        defaultMessage: config.defaultMessage,
        closingLabel: config.closingLabel,
        senderName: config.senderName,
        tagline: config.tagline,
        defaultTemplateId: config.defaultTemplateId,
        updatedAt: config.updatedAt
      },
      templates: DEFAULT_TEMPLATES_META,
      integrations: {
        cloudinaryConfigured: isCloudinaryConfigured()
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function updateConfig(req, res, next) {
  try {
    const parsed = configUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid configuration.' });
    }

    const config = await getOrCreateGreetingConfig();
    Object.assign(config, parsed.data);
    await config.save();

    return res.json({
      config: {
        yearLabel: config.yearLabel,
        headline: config.headline,
        salutationPrefix: config.salutationPrefix,
        defaultMessage: config.defaultMessage,
        closingLabel: config.closingLabel,
        senderName: config.senderName,
        tagline: config.tagline,
        defaultTemplateId: config.defaultTemplateId,
        updatedAt: config.updatedAt
      },
      templates: DEFAULT_TEMPLATES_META
    });
  } catch (err) {
    next(err);
  }
}
