import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    lead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      unique: true,
      sparse: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    normalizedPhone: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    country: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    university: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'University',
      default: null,
    },
    universityName: {
      type: String,
      trim: true,
      default: '',
    },
    academicInfo: {
      qualification: { type: String, trim: true, default: '' },
      passingYear: { type: String, trim: true, default: '' },
      neetStatus: { type: String, trim: true, default: '' },
      neetScore: { type: String, trim: true, default: '' },
      pcbPercentage: { type: String, trim: true, default: '' },
    },
    assignedCounsellor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Enrolled', 'Deferred', 'Graduated', 'Withdrawn'],
      default: 'Active',
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

studentSchema.index(
  { normalizedPhone: 1 },
  { unique: true, partialFilterExpression: { normalizedPhone: { $gt: '' } } }
);

export const Student = mongoose.model('Student', studentSchema);
