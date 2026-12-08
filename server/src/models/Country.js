import mongoose from 'mongoose';

const countrySchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    tagline: {
      type: String,
      trim: true,
      default: '',
    },
    introduction: {
      type: String,
      trim: true,
      default: '',
    },
    whyStudy: {
      type: [String],
      default: [],
    },
    eligibility: {
      type: [String],
      default: [],
    },
    requiredDocuments: {
      type: [String],
      default: [],
    },
    feeStructureNote: {
      type: String,
      trim: true,
      default:
        'Tuition and hostel fees vary by university and intake year. Request the verified university-wise fee breakdown during your free counselling session.',
    },
    hostelAccommodation: {
      type: String,
      trim: true,
      default: '',
    },
    studentLifestyle: {
      type: String,
      trim: true,
      default: '',
    },
    durationSummary: {
      type: String,
      trim: true,
      default: '6 Years (including clinical internship)',
    },
    mediumSummary: {
      type: String,
      trim: true,
      default: 'English Medium',
    },
    faqs: [
      {
        question: { type: String, trim: true },
        answer: { type: String, trim: true },
      },
    ],
    heroImage: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export const Country = mongoose.model('Country', countrySchema);
