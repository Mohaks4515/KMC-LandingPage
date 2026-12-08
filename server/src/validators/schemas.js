import { z } from 'zod';
import { LEAD_PRIORITIES, LEAD_STATUSES, NEET_STATUSES } from '../models/Lead.js';
import { FOLLOWUP_STATUSES, FOLLOWUP_TYPES } from '../models/FollowUp.js';
import { USER_ROLES } from '../models/User.js';
import { ADMISSION_STATUSES, APPLICATION_STATUSES, DOCUMENT_STATUSES } from '../models/Application.js';
import { isValidPhone } from '../utils/phone.js';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const createLeadSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(150),
  phone: z
    .string()
    .trim()
    .refine((val) => isValidPhone(val), 'Please enter a valid 10–15 digit mobile number'),
  email: z.string().trim().email('Please enter a valid email address'),
  country: z.string().trim().min(2, 'Please select an interested country'),
  neetStatus: z.enum(NEET_STATUSES).optional().default('Appearing'),
  neetScore: z.string().trim().max(20).optional().default(''),
  qualification: z.string().trim().min(2, 'Please enter your academic qualification').max(100),
  passingYear: z.string().trim().min(4, 'Please enter passing year').max(10),
  preferredUniversity: z.string().trim().max(180).optional().default(''),
  message: z.string().trim().max(2000).optional().default(''),
  source: z.string().trim().max(100).optional().default('Homepage'),
  sourcePage: z.string().trim().max(250).optional().default('/'),
  sourceForm: z.string().trim().max(120).optional().default('Enquiry Form'),
  campaign: z
    .object({
      utmSource: z.string().trim().max(120).optional().default(''),
      utmMedium: z.string().trim().max(120).optional().default(''),
      utmCampaign: z.string().trim().max(120).optional().default(''),
      utmTerm: z.string().trim().max(120).optional().default(''),
      utmContent: z.string().trim().max(120).optional().default(''),
    })
    .optional()
    .default({}),
  consentGiven: z.literal(true, {
    errorMap: () => ({ message: 'Please accept the privacy policy consent checkbox' }),
  }),
  // Honeypot anti-spam field — must remain empty
  companyWebsite: z.string().max(0, 'Spam detected').optional().default(''),
});

export const updateLeadSchema = z.object({
  fullName: z.string().trim().min(2).max(150).optional(),
  phone: z
    .string()
    .trim()
    .refine((val) => isValidPhone(val), 'Invalid phone number')
    .optional(),
  email: z.string().trim().email().optional(),
  country: z.string().trim().min(2).optional(),
  neetStatus: z.enum(NEET_STATUSES).optional(),
  neetScore: z.string().trim().max(20).optional(),
  qualification: z.string().trim().max(100).optional(),
  passingYear: z.string().trim().max(10).optional(),
  preferredUniversity: z.string().trim().max(180).optional(),
  message: z.string().trim().max(2000).optional(),
  priority: z.enum(LEAD_PRIORITIES).optional(),
  nextFollowUp: z.string().datetime().nullable().optional(),
  lastContactedAt: z.string().datetime().nullable().optional(),
});

export const updateLeadStatusSchema = z.object({
  status: z.enum(LEAD_STATUSES),
  note: z.string().trim().max(1000).optional().default(''),
});

export const assignLeadSchema = z.object({
  assignedTo: z.string().trim().nullable(),
});

export const bulkAssignSchema = z.object({
  leadIds: z.array(z.string().trim()).min(1, 'Select at least one lead'),
  assignedTo: z.string().trim().min(1, 'Select a counsellor'),
});

export const leadNoteSchema = z.object({
  note: z.string().trim().min(2, 'Note cannot be empty').max(1500),
});

export const createFollowUpSchema = z.object({
  leadId: z.string().trim().min(1, 'Lead ID is required'),
  assignedTo: z.string().trim().optional(),
  scheduledAt: z.string().min(1, 'Follow-up date and time are required'),
  type: z.enum(FOLLOWUP_TYPES).optional().default('Call'),
  notes: z.string().trim().max(1500).optional().default(''),
});

export const updateFollowUpSchema = z.object({
  scheduledAt: z.string().optional(),
  type: z.enum(FOLLOWUP_TYPES).optional(),
  status: z.enum(FOLLOWUP_STATUSES).optional(),
  notes: z.string().trim().max(1500).optional(),
  outcome: z.string().trim().max(1000).optional(),
  assignedTo: z.string().trim().optional(),
});

export const convertLeadSchema = z.object({
  universityName: z.string().trim().min(2, 'University name is required'),
  universityId: z.string().trim().optional(),
  country: z.string().trim().min(2).optional(),
  intake: z.string().trim().optional().default('September 2026'),
  pcbPercentage: z.string().trim().optional().default(''),
  remarks: z.string().trim().max(1000).optional().default(''),
});

export const createApplicationSchema = z.object({
  studentId: z.string().trim().min(1, 'Student is required'),
  universityId: z.string().trim().optional(),
  universityName: z.string().trim().min(2, 'University name is required'),
  country: z.string().trim().min(2, 'Country is required'),
  intake: z.string().trim().optional().default('September 2026'),
  applicationStatus: z.enum(APPLICATION_STATUSES).optional().default('Submitted'),
  documentStatus: z.enum(DOCUMENT_STATUSES).optional().default('Pending'),
  admissionStatus: z.enum(ADMISSION_STATUSES).optional().default('Pending'),
  remarks: z.string().trim().max(1000).optional().default(''),
});

export const updateApplicationSchema = z.object({
  universityName: z.string().trim().min(2).optional(),
  country: z.string().trim().min(2).optional(),
  intake: z.string().trim().optional(),
  applicationStatus: z.enum(APPLICATION_STATUSES).optional(),
  documentStatus: z.enum(DOCUMENT_STATUSES).optional(),
  admissionStatus: z.enum(ADMISSION_STATUSES).optional(),
  assignedCounsellor: z.string().trim().nullable().optional(),
  remarks: z.string().trim().max(1000).optional(),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(120),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(USER_ROLES).default('COUNSELLOR'),
  phone: z.string().trim().max(25).optional().default(''),
  designation: z.string().trim().max(100).optional().default('Admissions Counsellor'),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  role: z.enum(USER_ROLES).optional(),
  phone: z.string().trim().max(25).optional(),
  designation: z.string().trim().max(100).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(8).optional(),
});
