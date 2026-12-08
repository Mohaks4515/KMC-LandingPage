import mongoose from 'mongoose';

export const ACTIVITY_TYPES = [
  'CREATED',
  'DUPLICATE_ENQUIRY',
  'STATUS_CHANGE',
  'ASSIGNMENT',
  'NOTE',
  'FOLLOWUP_SCHEDULED',
  'FOLLOWUP_COMPLETED',
  'EDITED',
  'CONVERTED',
  'ARCHIVED',
];

const leadActivitySchema = new mongoose.Schema(
  {
    lead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ACTIVITY_TYPES,
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    previousValue: {
      type: String,
      default: '',
    },
    newValue: {
      type: String,
      default: '',
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

leadActivitySchema.index({ lead: 1, createdAt: -1 });

export const LeadActivity = mongoose.model('LeadActivity', leadActivitySchema);
