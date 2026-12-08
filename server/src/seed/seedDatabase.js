import { env } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { User } from '../models/User.js';
import { Country } from '../models/Country.js';
import { University } from '../models/University.js';
import { Testimonial } from '../models/Testimonial.js';
import { WebsiteContent } from '../models/WebsiteContent.js';
import { Lead } from '../models/Lead.js';
import { FollowUp } from '../models/FollowUp.js';
import { Student } from '../models/Student.js';
import { Application } from '../models/Application.js';
import { generateSequentialId } from '../utils/idGenerator.js';
import { normalizePhone } from '../utils/phone.js';
import { recordLeadActivity } from '../utils/audit.js';
import {
  countriesSeed,
  universitiesSeed,
  testimonialsSeed,
  websiteContentSeed,
  sampleLeadsSeed,
} from './seedData.js';

/**
 * Ensures catalog (countries, universities, testimonials, website content)
 * and initial Admin user exist idempotently without duplicate inserts.
 */
export async function ensureSeedData({ forceAdminSync = false, includeSampleEntries = false } = {}) {
  let countriesAdded = 0;
  for (const country of countriesSeed) {
    const res = await Country.updateOne(
      { slug: country.slug },
      { $setOnInsert: country },
      { upsert: true }
    );
    if (res.upsertedCount > 0) countriesAdded += 1;
  }
  if (countriesAdded > 0) {
    console.log(`[Seed] Inserted ${countriesAdded} countries (duplicate-safe).`);
  }

  let universitiesAdded = 0;
  for (const uni of universitiesSeed) {
    const res = await University.updateOne(
      { slug: uni.slug },
      { $setOnInsert: uni },
      { upsert: true }
    );
    if (res.upsertedCount > 0) universitiesAdded += 1;
  }
  if (universitiesAdded > 0) {
    console.log(`[Seed] Inserted ${universitiesAdded} universities (duplicate-safe).`);
  }

  let testimonialsAdded = 0;
  for (const item of testimonialsSeed) {
    const exists = await Testimonial.exists({ name: item.name, country: item.country });
    if (!exists) {
      await Testimonial.create(item);
      testimonialsAdded += 1;
    }
  }
  if (testimonialsAdded > 0) {
    console.log(`[Seed] Inserted ${testimonialsAdded} testimonials (duplicate-safe).`);
  }

  const existingContent = await WebsiteContent.findOne({ key: 'global' });
  if (!existingContent) {
    await WebsiteContent.create(websiteContentSeed);
    console.log('[Seed] Created initial global WebsiteContent.');
  } else if (!existingContent.fmgeHeroes || existingContent.fmgeHeroes.length === 0) {
    existingContent.fmgeHeroes = websiteContentSeed.fmgeHeroes;
    await existingContent.save();
    console.log('[Seed] Backfilled FMGE Heroes into global WebsiteContent.');
  }

  // Initial Admin bootstrap strictly from environment variables (never hardcoded credentials)
  let adminUser = null;
  if (env.adminEmail && env.adminPassword) {
    const email = env.adminEmail.toLowerCase().trim();
    adminUser = await User.findOne({ email });
    if (!adminUser) {
      const passwordHash = await User.hashPassword(env.adminPassword);
      adminUser = await User.create({
        name: env.adminName || 'KMC Admin',
        email,
        passwordHash,
        role: 'ADMIN',
        designation: 'System Administrator',
        isActive: true,
      });
      console.log(`[Seed] Bootstrapped initial ADMIN user: ${email}`);
    } else if (forceAdminSync) {
      adminUser.passwordHash = await User.hashPassword(env.adminPassword);
      adminUser.role = 'ADMIN';
      adminUser.isActive = true;
      await adminUser.save();
      console.log(`[Seed] Updated ADMIN password for: ${email}`);
    }
  } else {
    adminUser = await User.findOne({ role: 'ADMIN' });
    if (!adminUser) {
      console.warn(
        '[Seed] WARNING: No ADMIN user exists and ADMIN_EMAIL / ADMIN_PASSWORD are not set in environment.'
      );
    }
  }

  if (includeSampleEntries && env.nodeEnv !== 'test') {
    await ensureSampleCrmEntries(adminUser);
  }
}

/**
 * Inserts starter CRM entries (Leads, FollowUps, Students, Applications) duplicate-safely.
 * Skips any entry whose normalized phone or lowercase email is already present.
 */
export async function ensureSampleCrmEntries(adminUser = null) {
  let leadsAdded = 0;
  let followUpsAdded = 0;
  let studentsAdded = 0;
  let applicationsAdded = 0;

  for (const sample of sampleLeadsSeed) {
    const normalizedPhone = normalizePhone(sample.phone);
    const normalizedEmail = String(sample.email).toLowerCase().trim();

    const duplicateLead = await Lead.findOne({
      isArchived: false,
      $or: [{ normalizedPhone }, { email: normalizedEmail }],
    });
    if (duplicateLead) continue;

    const leadId = await generateSequentialId(Lead, 'leadId', 'KMC');
    const scheduledDate = sample.followUp
      ? new Date(Date.now() + (sample.followUp.offsetDays || 1) * 24 * 60 * 60 * 1000)
      : null;

    const lead = await Lead.create({
      leadId,
      fullName: sample.fullName,
      phone: sample.phone,
      normalizedPhone,
      email: normalizedEmail,
      country: sample.country,
      neetStatus: sample.neetStatus,
      neetScore: sample.neetScore || '',
      qualification: sample.qualification,
      passingYear: sample.passingYear,
      preferredUniversity: sample.preferredUniversity || '',
      message: sample.message || '',
      source: sample.source || 'Landing Page',
      sourcePage: sample.sourcePage || '/',
      sourceForm: sample.sourceForm || 'Contact Section Enquiry Form',
      status: sample.status || 'New',
      priority: sample.priority || 'Medium',
      assignedTo: adminUser?._id || null,
      nextFollowUp: sample.followUp?.status === 'Pending' ? scheduledDate : null,
      lastContactedAt: sample.status !== 'New' ? new Date() : null,
      consentGiven: true,
    });
    leadsAdded += 1;

    await recordLeadActivity({
      leadId: lead._id,
      type: 'CREATED',
      description: `Lead ${lead.leadId} inserted from ${lead.source} (${lead.sourcePage}).`,
      newValue: lead.status,
      performedBy: adminUser?._id || null,
    });

    if (sample.followUp) {
      await FollowUp.create({
        lead: lead._id,
        assignedTo: adminUser?._id || null,
        scheduledAt: scheduledDate,
        type: sample.followUp.type,
        status: sample.followUp.status,
        notes: sample.followUp.notes,
        outcome: sample.followUp.outcome || '',
        completedAt: sample.followUp.status === 'Completed' ? new Date() : null,
        createdBy: adminUser?._id || null,
      });
      followUpsAdded += 1;
    }

    if (sample.status === 'Converted' && sample.application) {
      const existingStudent = await Student.findOne({
        $or: [{ email: normalizedEmail }, { normalizedPhone }],
      });
      if (!existingStudent) {
        const studentId = await generateSequentialId(Student, 'studentId', 'STU');
        const student = await Student.create({
          studentId,
          lead: lead._id,
          fullName: lead.fullName,
          phone: lead.phone,
          normalizedPhone,
          email: normalizedEmail,
          country: lead.country,
          universityName: sample.preferredUniversity || '',
          academicInfo: {
            qualification: lead.qualification,
            passingYear: lead.passingYear,
            neetStatus: lead.neetStatus,
            neetScore: lead.neetScore,
            pcbPercentage: sample.pcbPercentage || '',
          },
          assignedCounsellor: adminUser?._id || null,
          status: 'Active',
          notes: sample.application.remarks || '',
        });
        studentsAdded += 1;

        lead.convertedStudent = student._id;
        await lead.save();

        const applicationId = await generateSequentialId(Application, 'applicationId', 'APP');
        await Application.create({
          applicationId,
          student: student._id,
          lead: lead._id,
          universityName: sample.preferredUniversity || `${lead.country} Medical University`,
          country: lead.country,
          intake: 'September 2026',
          applicationStatus: sample.application.applicationStatus,
          documentStatus: sample.application.documentStatus,
          admissionStatus: sample.application.admissionStatus,
          assignedCounsellor: adminUser?._id || null,
          remarks: sample.application.remarks || '',
        });
        applicationsAdded += 1;
      }
    }
  }

  console.log(
    `[Seed] CRM entries synced (duplicate-safe): +${leadsAdded} leads, +${followUpsAdded} follow-ups, +${studentsAdded} students, +${applicationsAdded} applications.`
  );
}

// Allow standalone CLI execution: `npm run seed`
const isDirectRun =
  process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('/seedDatabase.js');

if (isDirectRun) {
  connectDatabase()
    .then(() => Promise.all([Lead.syncIndexes(), Student.syncIndexes()]))
    .then(() => ensureSeedData({ forceAdminSync: true, includeSampleEntries: true }))
    .then(() => {
      console.log('[Seed] Database seeding complete.');
      return disconnectDatabase();
    })
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}
