import mongoose from 'mongoose';

export const FOLLOWUP_TYPES = [
  'Call',
  'WhatsApp',
  'Video Counselling',
  'Office Visit',
  'Email',
  'Document Check',
];

export const FOLLOWUP_STATUSES = ['Pending', 'Completed', 'Cancelled', 'Rescheduled'];

const followUpSchema = new mongoose.Schema(
  {
    lead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      required: true,
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    scheduledAt: {
      type: Date,
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: FOLLOWUP_TYPES,
      default: 'Call',
    },
    status: {
      type: String,
      enum: FOLLOWUP_STATUSES,
      default: 'Pending',
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1500,
      default: '',
    },
    outcome: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    completedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

followUpSchema.index({ status: 1, scheduledAt: 1 });

export const FollowUp = mongoose.model('FollowUp', followUpSchema);
