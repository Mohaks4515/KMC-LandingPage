import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'Draft',
  'Submitted',
  'Invitation Issued',
  'Visa Applied',
  'Visa Approved',
  'Enrolled',
  'Rejected',
];

export const DOCUMENT_STATUSES = ['Pending', 'Partial', 'Verified', 'Apostilled'];

export const ADMISSION_STATUSES = [
  'Pending',
  'Offer Letter Received',
  'Seat Confirmed',
  'Admitted',
  'Cancelled',
];

const applicationSchema = new mongoose.Schema(
  {
    applicationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    lead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      default: null,
    },
    university: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'University',
      default: null,
    },
    universityName: {
      type: String,
      required: true,
      trim: true,
    },
    country: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    intake: {
      type: String,
      trim: true,
      default: 'September 2026',
    },
    applicationStatus: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Draft',
      index: true,
    },
    documentStatus: {
      type: String,
      enum: DOCUMENT_STATUSES,
      default: 'Pending',
    },
    admissionStatus: {
      type: String,
      enum: ADMISSION_STATUSES,
      default: 'Pending',
    },
    assignedCounsellor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

export const Application = mongoose.model('Application', applicationSchema);
