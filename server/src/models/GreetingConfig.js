import mongoose from 'mongoose';
import { ALLOWED_TEMPLATES } from './Recipient.js';

export const DEFAULT_GREETING_MESSAGE =
  'As we welcome another year filled with opportunities, dreams and new beginnings, NewsPercent wishes you happiness, good health, success and prosperity.\n\nThank you for being a part of our journey. Your encouragement, trust and support mean a lot to us.\n\nMay 2027 bring you countless opportunities and memorable moments.';

export const DEFAULT_TEMPLATES_META = [
  {
    id: 'editorial-ivory',
    name: 'Editorial Ivory',
    description: 'Warm ivory broadsheet layout with yellow hairline rule and serif headline.'
  },
  {
    id: 'press-yellow',
    name: 'Press Yellow Frame',
    description: 'Signature NewsPercent yellow masthead stripe with crisp charcoal typography.'
  },
  {
    id: 'classic-monograph',
    name: 'Classic Monograph',
    description: 'Centered literary card with generous margins and dignified portrait frame.'
  }
];

const greetingConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'default'
    },
    yearLabel: {
      type: String,
      trim: true,
      maxlength: 20,
      default: '2027'
    },
    headline: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'HAPPY NEW YEAR 2027'
    },
    salutationPrefix: {
      type: String,
      trim: true,
      maxlength: 40,
      default: 'Dear'
    },
    defaultMessage: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: DEFAULT_GREETING_MESSAGE
    },
    closingLabel: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'With warm wishes,'
    },
    senderName: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'TEAM NEWSPERCENT'
    },
    tagline: {
      type: String,
      trim: true,
      maxlength: 140,
      default: 'A Movement Against Noisy Media.'
    },
    defaultTemplateId: {
      type: String,
      enum: ALLOWED_TEMPLATES,
      default: 'editorial-ivory'
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

export const GreetingConfig = mongoose.model('GreetingConfig', greetingConfigSchema);

export async function getOrCreateGreetingConfig() {
  let config = await GreetingConfig.findOne({ key: 'default' });
  if (!config) {
    config = await GreetingConfig.create({ key: 'default' });
  }
  return config;
}
