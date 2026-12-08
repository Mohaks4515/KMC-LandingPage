import mongoose from 'mongoose';

export const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Interested',
  'Counselling Scheduled',
  'Counselling Completed',
  'Application Started',
  'Documents Pending',
  'Applied',
  'Admission Confirmed',
  'Converted',
  'Not Interested',
  'Lost',
];

export const LEAD_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

export const NEET_STATUSES = ['Qualified', 'Appearing', 'Not Qualified', 'Not Appeared'];

const leadSchema = new mongoose.Schema(
  {
    leadId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    normalizedPhone: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    country: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    neetStatus: {
      type: String,
      enum: NEET_STATUSES,
      default: 'Appearing',
    },
    neetScore: {
      type: String,
      trim: true,
      default: '',
    },
    qualification: {
      type: String,
      trim: true,
      default: '12th PCB',
    },
    passingYear: {
      type: String,
      trim: true,
      default: '',
    },
    preferredUniversity: {
      type: String,
      trim: true,
      default: '',
    },
    message: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    source: {
      type: String,
      trim: true,
      default: 'Homepage',
      index: true,
    },
    sourcePage: {
      type: String,
      trim: true,
      default: '/',
    },
    sourceForm: {
      type: String,
      trim: true,
      default: 'Primary Enquiry Form',
    },
    campaign: {
      utmSource: { type: String, trim: true, default: '' },
      utmMedium: { type: String, trim: true, default: '' },
      utmCampaign: { type: String, trim: true, default: '' },
      utmTerm: { type: String, trim: true, default: '' },
      utmContent: { type: String, trim: true, default: '' },
    },
    status: {
      type: String,
      enum: LEAD_STATUSES,
      default: 'New',
      index: true,
    },
    priority: {
      type: String,
      enum: LEAD_PRIORITIES,
      default: 'Medium',
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    nextFollowUp: {
      type: Date,
      default: null,
      index: true,
    },
    lastContactedAt: {
      type: Date,
      default: null,
    },
    duplicateCount: {
      type: Number,
      default: 0,
    },
    lastEnquiryAt: {
      type: Date,
      default: Date.now,
    },
    consentGiven: {
      type: Boolean,
      default: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
    convertedStudent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      default: null,
    },
  },
  { timestamps: true }
);

leadSchema.index({ createdAt: -1 });
leadSchema.index({ status: 1, country: 1, isArchived: 1 });
leadSchema.index(
  { normalizedPhone: 1 },
  { unique: true, partialFilterExpression: { isArchived: false } }
);
leadSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { isArchived: false } }
);

export const Lead = mongoose.model('Lead', leadSchema);
