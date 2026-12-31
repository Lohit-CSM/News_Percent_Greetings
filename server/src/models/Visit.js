import mongoose from 'mongoose';

const visitSchema = new mongoose.Schema(
  {
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Recipient',
      required: true,
      index: true
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true
    },
    // Privacy-safe SHA-256 salted hash — raw visitor IPs are never stored.
    visitorHash: {
      type: String,
      required: true,
      index: true
    },
    deviceType: {
      type: String,
      enum: ['mobile', 'tablet', 'desktop', 'unknown'],
      default: 'unknown'
    },
    referrerHost: {
      type: String,
      trim: true,
      maxlength: 120,
      default: ''
    },
    visitedAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    versionKey: false
  }
);

visitSchema.index({ recipientId: 1, visitorHash: 1 });
visitSchema.index({ visitedAt: -1 });

export const Visit = mongoose.model('Visit', visitSchema);
