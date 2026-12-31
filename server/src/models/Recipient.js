import mongoose from 'mongoose';

export const ALLOWED_TEMPLATES = ['editorial-ivory', 'press-yellow', 'classic-monograph'];

const recipientSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [1, 'Full name is required'],
      maxlength: [120, 'Full name cannot exceed 120 characters']
    },
    designation: {
      type: String,
      trim: true,
      maxlength: [120, 'Designation cannot exceed 120 characters'],
      default: ''
    },
    organisation: {
      type: String,
      trim: true,
      maxlength: [160, 'Organisation cannot exceed 160 characters'],
      default: ''
    },
    photoUrl: {
      type: String,
      trim: true,
      maxlength: 600,
      default: ''
    },
    photoPublicId: {
      type: String,
      trim: true,
      maxlength: 300,
      default: ''
    },
    message: {
      type: String,
      trim: true,
      maxlength: [2000, 'Personalised message cannot exceed 2000 characters'],
      default: ''
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid greeting slug format'],
      index: true
    },
    status: {
      type: String,
      enum: ['active', 'disabled'],
      default: 'active',
      index: true
    },
    templateId: {
      type: String,
      enum: ALLOWED_TEMPLATES,
      default: 'editorial-ivory'
    },
    viewCount: {
      type: Number,
      default: 0,
      min: 0
    },
    uniqueVisitorCount: {
      type: Number,
      default: 0,
      min: 0
    },
    lastViewedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

recipientSchema.index({ fullName: 'text', designation: 'text', organisation: 'text' });
recipientSchema.index({ createdAt: -1 });
recipientSchema.index({ viewCount: -1 });

export const Recipient = mongoose.model('Recipient', recipientSchema);
