import mongoose from 'mongoose';

const universitySchema = new mongoose.Schema(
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
      trim: true,
    },
    countrySlug: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    countryName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    city: {
      type: String,
      trim: true,
      default: '',
    },
    establishedYear: {
      type: String,
      trim: true,
      default: '',
    },
    course: {
      type: String,
      trim: true,
      default: 'MBBS / General Medicine',
    },
    duration: {
      type: String,
      trim: true,
      default: '6 Years',
    },
    medium: {
      type: String,
      trim: true,
      default: 'English',
    },
    clinicalBase: {
      type: String,
      trim: true,
      default: '',
    },
    recognition: {
      type: [String],
      default: ['WHO', 'WDOMS', 'NMC Guidelines Compliant'],
    },
    recognitionVerifiedNote: {
      type: String,
      trim: true,
      default:
        'Listed in international medical directories; verify latest NMC/WDOMS status during counselling.',
    },
    tuitionFeeNote: {
      type: String,
      trim: true,
      default: 'Editable placeholder — Request official 2026 fee sheet from KMC counsellor',
    },
    hostelInfo: {
      type: String,
      trim: true,
      default: 'Separate hostel accommodation and Indian food coordination available.',
    },
    overview: {
      type: String,
      trim: true,
      default: '',
    },
    learningExperience: {
      type: String,
      trim: true,
      default: '',
    },
    campusLife: {
      type: String,
      trim: true,
      default: '',
    },
    admissionRequirements: {
      type: [String],
      default: [
        '10+2 with Physics, Chemistry & Biology (min 50% for General, 40% for reserved categories)',
        'Valid NEET qualification as per NMC norms',
        'Minimum age 17 years by 31st December of admission year',
        'Valid passport and verified academic transcripts',
      ],
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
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

universitySchema.index({ name: 'text', city: 'text', countryName: 'text' });

export const University = mongoose.model('University', universitySchema);
