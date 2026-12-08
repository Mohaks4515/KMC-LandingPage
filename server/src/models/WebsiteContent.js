import mongoose from 'mongoose';

const websiteContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'global',
    },
    companyName: { type: String, default: 'KMC Edutech Pvt. Ltd.' },
    brandShortName: { type: String, default: 'KMC Edutech' },
    cinNumber: { type: String, default: 'U85303RJ2026PTC111059' },
    phone: { type: String, default: '+91-7597303597' },
    whatsappNumber: { type: String, default: '917597303597' },
    email: { type: String, default: 'egmsedu@gmail.com' },
    address: {
      type: String,
      default: '10, Sukh Vihar, 2nd Floor, Main Gurjar Ki Thadi Chouraha, Jaipur - 302019, Rajasthan',
    },
    announcementBanner: {
      text: {
        type: String,
        default: 'MBBS Abroad Admissions 2026-27 Open — Transparent Guidance & Zero Donation Policy',
      },
      isActive: { type: Boolean, default: true },
    },
    hero: {
      headline: {
        type: String,
        default: 'Your Dream of Becoming a Doctor Starts Here.',
      },
      subheadline: {
        type: String,
        default:
          'Explore global medical education opportunities with expert admission guidance, university selection and dedicated student support.',
      },
      primaryCta: { type: String, default: 'Book Free Counselling' },
      secondaryCta: { type: String, default: 'Explore Destinations' },
    },
    stats: [
      {
        label: { type: String },
        value: { type: String },
        note: { type: String, default: '' },
      },
    ],
    leadership: [
      {
        name: { type: String },
        role: { type: String },
        message: { type: String },
        image: { type: String, default: '' },
      },
    ],
    about: {
      headline: { type: String, default: "We Don't Just Process Admissions. We Build Doctors." },
      overview: { type: String, default: '' },
      vision: { type: String, default: '' },
      mission: { type: String, default: '' },
      counsellingApproach: { type: String, default: '' },
      supportEcosystem: { type: String, default: '' },
    },
    services: [
      {
        slug: { type: String },
        title: { type: String },
        eyebrow: { type: String },
        shortDescription: { type: String },
        fullDescription: { type: String },
        highlights: [String],
        icon: { type: String },
      },
    ],
    faqs: [
      {
        question: { type: String },
        answer: { type: String },
      },
    ],
    blogs: [
      {
        slug: { type: String },
        title: { type: String },
        excerpt: { type: String },
        content: { type: String },
        category: { type: String },
        publishedAt: { type: String },
        readTime: { type: String },
        image: { type: String, default: '' },
      },
    ],
    gallery: [
      {
        title: { type: String },
        category: { type: String },
        image: { type: String },
      },
    ],
    fmgeHeroes: [
      {
        title: { type: String },
        badge: { type: String, default: 'FMGE Cleared' },
        image: { type: String },
      },
    ],
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

export const WebsiteContent = mongoose.model('WebsiteContent', websiteContentSchema);
