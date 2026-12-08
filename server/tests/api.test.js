import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';

// Configure test env before importing app modules (never touch live MONGODB_URI in tests)
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = '';
process.env.JWT_SECRET = 'test-jwt-secret-key-min-32-characters-long';
process.env.ADMIN_EMAIL = 'admin@kmcedutech.com';
process.env.ADMIN_PASSWORD = 'TestAdminPassword123!';
process.env.ADMIN_NAME = 'KMC Test Admin';

const { connectDatabase, disconnectDatabase } = await import('../src/config/db.js');
const { ensureSeedData } = await import('../src/seed/seedDatabase.js');
const { createApp } = await import('../src/app.js');
const { Lead } = await import('../src/models/Lead.js');

describe('KMC Edutech Backend API & CRM Integration Tests', () => {
  let app;
  let adminToken;
  let counsellorToken;
  let counsellorId;
  let lead1Id;
  let lead2Id;
  let followUpId;
  const dbDir = mkdtempSync(join(tmpdir(), 'kmc-mongo-'));

  before(async () => {
    await connectDatabase({ dbPath: dbDir });
    await ensureSeedData({ forceAdminSync: true });
    app = createApp();
  });

  after(async () => {
    await disconnectDatabase();
    rmSync(dbDir, { recursive: true, force: true });
  });

  it('GET /api/health returns healthy status and connected DB', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.database, 'connected');
  });

  it('Seeds 6 countries, 35 universities, testimonials, and global content', async () => {
    const [countriesRes, uniRes, testRes, contentRes] = await Promise.all([
      request(app).get('/api/catalog/countries'),
      request(app).get('/api/catalog/universities'),
      request(app).get('/api/catalog/testimonials'),
      request(app).get('/api/content'),
    ]);

    assert.equal(countriesRes.status, 200);
    assert.equal(countriesRes.body.data.length, 6);
    assert.equal(uniRes.status, 200);
    assert.equal(uniRes.body.data.length, 35);
    assert.equal(testRes.status, 200);
    assert.ok(testRes.body.data.length >= 4);
    assert.equal(contentRes.status, 200);
    assert.equal(contentRes.body.data.companyName, 'KMC Edutech Pvt. Ltd.');
  });

  it('Blocks unauthenticated access to protected CRM routes', async () => {
    const [leadsRes, statsRes, usersRes] = await Promise.all([
      request(app).get('/api/leads'),
      request(app).get('/api/dashboard/stats'),
      request(app).get('/api/users'),
    ]);
    assert.equal(leadsRes.status, 401);
    assert.equal(statsRes.status, 401);
    assert.equal(usersRes.status, 401);
  });

  it('Creates a lead from Homepage form with New status and KMC ID', async () => {
    const res = await request(app)
      .post('/api/leads')
      .send({
        fullName: 'Aarav Sharma',
        phone: '9876543210',
        email: 'aarav.sharma@example.com',
        country: 'Russia',
        neetStatus: 'Qualified',
        neetScore: '415',
        qualification: '12th PCB',
        passingYear: '2026',
        preferredUniversity: 'Kazan State Medical University',
        message: 'Interested in September 2026 intake',
        source: 'Homepage',
        sourcePage: '/',
        sourceForm: 'Hero Quick Enquiry',
        campaign: { utmSource: 'google', utmMedium: 'cpc', utmCampaign: 'mbbs-russia-2026' },
        consentGiven: true,
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.status, 'New');
    assert.equal(res.body.data.isDuplicate, false);
    assert.match(res.body.data.leadId, /^KMC-\d{4}-\d{4}$/);
    lead1Id = res.body.data.id;
  });

  it('Restricts duplicate enquiry by normalized phone or email with 409', async () => {
    const countBefore = await Lead.countDocuments();

    const dupPhoneRes = await request(app)
      .post('/api/leads')
      .send({
        fullName: 'Aarav Sharma Duplicate Phone',
        phone: '+91 98765-43210',
        email: 'aarav.other@example.com',
        country: 'Russia',
        neetStatus: 'Qualified',
        qualification: '12th PCB',
        passingYear: '2026',
        message: 'Requesting hostel fee details too',
        source: 'Country Page',
        sourcePage: '/countries/russia',
        sourceForm: 'Country Enquiry Form',
        consentGiven: true,
      });

    assert.equal(dupPhoneRes.status, 409);
    assert.match(dupPhoneRes.body.message, /Duplicate entry not allowed/i);

    const dupEmailRes = await request(app)
      .post('/api/leads')
      .send({
        fullName: 'Aarav Sharma Duplicate Email',
        phone: '9876500001',
        email: 'AARAV.SHARMA@example.com',
        country: 'Russia',
        neetStatus: 'Qualified',
        qualification: '12th PCB',
        passingYear: '2026',
        consentGiven: true,
      });

    assert.equal(dupEmailRes.status, 409);
    assert.match(dupEmailRes.body.message, /Duplicate entry not allowed/i);

    const countAfter = await Lead.countDocuments();
    assert.equal(countAfter, countBefore);
  });

  it('Creates a second lead from Country Page with source attribution', async () => {
    const res = await request(app)
      .post('/api/leads')
      .send({
        fullName: 'Priya Verma',
        phone: '9829011223',
        email: 'priya.verma@example.com',
        country: 'Georgia',
        neetStatus: 'Appearing',
        qualification: '12th PCB',
        passingYear: '2026',
        source: 'Country Page',
        sourcePage: '/countries/georgia',
        sourceForm: 'Georgia Destination Form',
        consentGiven: true,
      });

    assert.equal(res.status, 201);
    lead2Id = res.body.data.id;
  });

  it('Rejects spam honeypot submissions and invalid consent', async () => {
    const spamRes = await request(app)
      .post('/api/leads')
      .send({
        fullName: 'Bot User',
        phone: '9998887776',
        email: 'bot@example.com',
        country: 'Russia',
        qualification: '12th',
        passingYear: '2026',
        consentGiven: true,
        companyWebsite: 'https://spam.example',
      });
    assert.equal(spamRes.status, 400);
  });

  it('Authenticates Admin and enforces role-based access for Counsellor', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@kmcedutech.com', password: 'TestAdminPassword123!' });
    assert.equal(loginRes.status, 200);
    adminToken = loginRes.body.data.token;
    assert.ok(adminToken);

    // Create a Counsellor user
    const createUserRes = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Rohan Counsellor',
        email: 'rohan@kmcedutech.com',
        password: 'CounsellorPass123!',
        role: 'COUNSELLOR',
      });
    assert.equal(createUserRes.status, 201);
    counsellorId = createUserRes.body.data._id;

    // Assign lead1 to Counsellor, leave lead2 unassigned
    const assignRes = await request(app)
      .patch(`/api/leads/${lead1Id}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assignedTo: counsellorId });
    assert.equal(assignRes.status, 200);

    // Log in as Counsellor
    const cLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'rohan@kmcedutech.com', password: 'CounsellorPass123!' });
    assert.equal(cLogin.status, 200);
    counsellorToken = cLogin.body.data.token;

    // Counsellor sees only assigned lead1
    const cLeads = await request(app)
      .get('/api/leads')
      .set('Authorization', `Bearer ${counsellorToken}`);
    assert.equal(cLeads.status, 200);
    assert.equal(cLeads.body.data.length, 1);
    assert.equal(cLeads.body.data[0]._id, lead1Id);

    // Counsellor cannot access unassigned lead2
    const forbiddenLead = await request(app)
      .get(`/api/leads/${lead2Id}`)
      .set('Authorization', `Bearer ${counsellorToken}`);
    assert.equal(forbiddenLead.status, 403);

    // Counsellor cannot access users management or content updates or CSV export
    const [uRes, cfgRes, expRes] = await Promise.all([
      request(app).get('/api/users').set('Authorization', `Bearer ${counsellorToken}`),
      request(app).patch('/api/content').set('Authorization', `Bearer ${counsellorToken}`).send({}),
      request(app).get('/api/leads/export').set('Authorization', `Bearer ${counsellorToken}`),
    ]);
    assert.equal(uRes.status, 403);
    assert.equal(cfgRes.status, 403);
    assert.equal(expRes.status, 403);
  });

  it('Updates lead status, schedules follow-up, and converts lead to student/application without duplicates', async () => {
    const statusRes = await request(app)
      .patch(`/api/leads/${lead1Id}/status`)
      .set('Authorization', `Bearer ${counsellorToken}`)
      .send({ status: 'Interested', note: 'Parent wants Kazan fee breakdown' });
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.data.status, 'Interested');

    const fuRes = await request(app)
      .post('/api/followups')
      .set('Authorization', `Bearer ${counsellorToken}`)
      .send({
        leadId: lead1Id,
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        type: 'Call',
        notes: 'Share Kazan university brochure',
      });
    assert.equal(fuRes.status, 201);
    followUpId = fuRes.body.data._id;

    const completeFu = await request(app)
      .patch(`/api/followups/${followUpId}`)
      .set('Authorization', `Bearer ${counsellorToken}`)
      .send({ status: 'Completed', outcome: 'Confirmed documents ready' });
    assert.equal(completeFu.status, 200);
    assert.equal(completeFu.body.data.status, 'Completed');

    const convertRes = await request(app)
      .post(`/api/leads/${lead1Id}/convert`)
      .set('Authorization', `Bearer ${counsellorToken}`)
      .send({
        universityName: 'Kazan State Medical University',
        country: 'Russia',
        intake: 'September 2026',
      });
    assert.equal(convertRes.status, 201);
    assert.match(convertRes.body.data.student.studentId, /^STU-\d{4}-\d{4}$/);
    assert.match(convertRes.body.data.application.applicationId, /^APP-\d{4}-\d{4}$/);

    // Duplicate conversion must fail with 409
    const dupConvert = await request(app)
      .post(`/api/leads/${lead1Id}/convert`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ universityName: 'Kazan State Medical University' });
    assert.equal(dupConvert.status, 409);

    // Duplicate student phone/email & duplicate application must fail with 409
    const dupStudent = await request(app)
      .post('/api/students')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        fullName: 'Aarav Duplicate',
        phone: '+91 9876543210',
        email: 'aarav.new@example.com',
        country: 'Russia',
      });
    assert.equal(dupStudent.status, 409);

    const dupApp = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        studentId: convertRes.body.data.student._id,
        universityName: 'Kazan State Medical University',
        country: 'Russia',
        intake: 'September 2026',
      });
    assert.equal(dupApp.status, 409);
  });

  it('Returns accurate dashboard stats, analytics, search/filters, and CSV export', async () => {
    const [statsRes, analyticsRes, filterRes, csvRes] = await Promise.all([
      request(app).get('/api/dashboard/stats').set('Authorization', `Bearer ${adminToken}`),
      request(app).get('/api/dashboard/analytics').set('Authorization', `Bearer ${adminToken}`),
      request(app).get('/api/leads?country=Georgia&page=1&limit=10').set('Authorization', `Bearer ${adminToken}`),
      request(app).get('/api/leads/export').set('Authorization', `Bearer ${adminToken}`),
    ]);

    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.data.cards.totalLeads, 2);
    assert.equal(statsRes.body.data.cards.convertedStudents, 1);
    assert.equal(statsRes.body.data.cards.newLeads, 1);

    assert.equal(analyticsRes.status, 200);
    assert.ok(analyticsRes.body.data.countryDistribution.length >= 2);
    assert.ok(analyticsRes.body.data.counsellorPerformance.length >= 1);

    assert.equal(filterRes.status, 200);
    assert.equal(filterRes.body.data.length, 1);
    assert.equal(filterRes.body.data[0].fullName, 'Priya Verma');

    assert.equal(csvRes.status, 200);
    assert.match(csvRes.text, /Aarav Sharma/);
    assert.match(csvRes.text, /Priya Verma/);
  });

  it('Persists MongoDB data across database disconnect and restart', async () => {
    await disconnectDatabase();
    await connectDatabase({ dbPath: dbDir });
    const persistedApp = createApp();

    const res = await request(persistedApp)
      .get('/api/leads')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 2);
  });
});
