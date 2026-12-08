import mongoose from 'mongoose';
import { Lead, LEAD_STATUSES } from '../models/Lead.js';
import { LeadActivity } from '../models/LeadActivity.js';
import { FollowUp } from '../models/FollowUp.js';
import { Student } from '../models/Student.js';
import { Application } from '../models/Application.js';
import { User } from '../models/User.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { normalizePhone } from '../utils/phone.js';
import { generateSequentialId } from '../utils/idGenerator.js';
import { recordAudit, recordLeadActivity } from '../utils/audit.js';

const DUPLICATE_WINDOW_DAYS = 30;

function buildLeadScopeFilter(user) {
  if (user.role === 'COUNSELLOR') {
    return { assignedTo: user._id };
  }
  return {};
}

function assertLeadAccess(lead, user) {
  if (user.role === 'COUNSELLOR') {
    const assignedId = lead.assignedTo?._id?.toString() || lead.assignedTo?.toString();
    if (assignedId !== user._id.toString()) {
      throw new AppError('You can only access leads assigned to you.', 403);
    }
  }
}

function escapeCsvCell(val) {
  const str = String(val ?? '').replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

function buildConflictLabel(existing, normalizedPhone, normalizedEmail) {
  const phoneMatches = existing.normalizedPhone === normalizedPhone;
  const emailMatches = existing.email === normalizedEmail;
  if (phoneMatches && emailMatches) return 'phone number and email address';
  if (phoneMatches) return 'phone number';
  return 'email address';
}

/**
 * Centralized public + CRM lead creation endpoint: POST /api/leads
 * Strictly restricts duplicate active enquiries by normalized phone number or email.
 */
export async function createLead(req, res, next) {
  try {
    const body = req.validatedBody;
    const normalizedPhone = normalizePhone(body.phone);
    const normalizedEmail = String(body.email || '').toLowerCase().trim();

    const existingLead = await Lead.findOne({
      isArchived: false,
      $or: [{ normalizedPhone }, { email: normalizedEmail }],
    }).sort({ createdAt: -1 });

    if (existingLead) {
      const conflictLabel = buildConflictLabel(existingLead, normalizedPhone, normalizedEmail);
      await recordLeadActivity({
        leadId: existingLead._id,
        type: 'DUPLICATE_ENQUIRY',
        description: `Blocked duplicate entry from ${body.source} (${body.sourcePage}) matching ${conflictLabel}.`,
        newValue: body.source,
        metadata: {
          blocked: true,
          source: body.source,
          sourcePage: body.sourcePage,
          sourceForm: body.sourceForm,
          country: body.country,
        },
      });

      return next(
        new AppError(
          `Duplicate entry not allowed: an enquiry with this ${conflictLabel} is already registered (Ref: ${existingLead.leadId}).`,
          409
        )
      );
    }

    const leadId = await generateSequentialId(Lead, 'leadId', 'KMC');
    const lead = await Lead.create({
      leadId,
      fullName: body.fullName,
      phone: body.phone,
      normalizedPhone,
      email: body.email,
      country: body.country,
      neetStatus: body.neetStatus,
      neetScore: body.neetScore || '',
      qualification: body.qualification,
      passingYear: body.passingYear,
      preferredUniversity: body.preferredUniversity || '',
      message: body.message || '',
      source: body.source || 'Homepage',
      sourcePage: body.sourcePage || '/',
      sourceForm: body.sourceForm || 'Enquiry Form',
      campaign: body.campaign || {},
      status: 'New',
      priority: 'Medium',
      consentGiven: true,
    });

    await recordLeadActivity({
      leadId: lead._id,
      type: 'CREATED',
      description: `Lead ${lead.leadId} created via ${lead.source} (${lead.sourcePage}).`,
      newValue: 'New',
      metadata: {
        source: lead.source,
        sourcePage: lead.sourcePage,
        sourceForm: lead.sourceForm,
        campaign: lead.campaign,
      },
    });

    return sendSuccess(res, {
      status: 201,
      message: 'Thank you! Your counselling enquiry has been submitted successfully.',
      data: {
        leadId: lead.leadId,
        id: lead._id,
        status: lead.status,
        isDuplicate: false,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getLeads(req, res, next) {
  try {
    const {
      search = '',
      country = '',
      status = '',
      priority = '',
      source = '',
      assignedTo = '',
      dateFrom = '',
      dateTo = '',
      archived = 'false',
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = '1',
      limit = '15',
    } = req.query;

    const filter = {
      ...buildLeadScopeFilter(req.user),
      isArchived: archived === 'true',
    };

    if (search.trim()) {
      const q = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(q, 'i');
      filter.$or = [
        { fullName: regex },
        { phone: regex },
        { normalizedPhone: regex },
        { email: regex },
        { leadId: regex },
      ];
    }

    if (country) filter.country = country;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (source) filter.source = source;
    if (assignedTo && req.user.role !== 'COUNSELLOR') {
      filter.assignedTo = assignedTo === 'unassigned' ? null : assignedTo;
    }

    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    const allowedSort = new Set([
      'createdAt',
      'fullName',
      'country',
      'status',
      'priority',
      'nextFollowUp',
      'lastContactedAt',
    ]);
    const sortField = allowedSort.has(sortBy) ? sortBy : 'createdAt';
    const sortDir = sortOrder === 'asc' ? 1 : -1;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 15));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      Lead.find(filter)
        .populate('assignedTo', 'name email role')
        .sort({ [sortField]: sortDir })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Lead.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      data: items,
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function exportLeadsCsv(req, res, next) {
  try {
    const { country = '', status = '', priority = '' } = req.query;
    const filter = { isArchived: false };
    if (country) filter.country = country;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const leads = await Lead.find(filter)
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    const headers = [
      'Lead ID',
      'Student Name',
      'Phone',
      'Email',
      'Country',
      'NEET Status',
      'NEET Score',
      'Qualification',
      'Passing Year',
      'Preferred University',
      'Source',
      'Source Page',
      'Assigned Counsellor',
      'Status',
      'Priority',
      'Created Date',
    ];

    const rows = leads.map((l) => [
      l.leadId,
      l.fullName,
      l.phone,
      l.email,
      l.country,
      l.neetStatus,
      l.neetScore,
      l.qualification,
      l.passingYear,
      l.preferredUniversity,
      l.source,
      l.sourcePage,
      l.assignedTo?.name || 'Unassigned',
      l.status,
      l.priority,
      new Date(l.createdAt).toISOString(),
    ]);

    const csv = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');

    await recordAudit({
      user: req.user,
      action: 'EXPORT_LEADS_CSV',
      resourceType: 'Lead',
      details: { count: leads.length },
      req,
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="kmc-leads-export.csv"');
    return res.status(200).send(csv);
  } catch (err) {
    return next(err);
  }
}

export async function getLeadById(req, res, next) {
  try {
    const { id } = req.params;
    const query = mongoose.isValidObjectId(id) ? { _id: id } : { leadId: id };
    const lead = await Lead.findOne(query)
      .populate('assignedTo', 'name email role phone designation')
      .populate('convertedStudent');

    if (!lead) {
      return next(new AppError('Lead not found.', 404));
    }

    assertLeadAccess(lead, req.user);

    const [activities, followUps, applications] = await Promise.all([
      LeadActivity.find({ lead: lead._id })
        .populate('performedBy', 'name role')
        .sort({ createdAt: -1 })
        .lean(),
      FollowUp.find({ lead: lead._id })
        .populate('assignedTo', 'name role')
        .sort({ scheduledAt: -1 })
        .lean(),
      lead.convertedStudent
        ? Application.find({ student: lead.convertedStudent._id }).sort({ createdAt: -1 }).lean()
        : Promise.resolve([]),
    ]);

    return sendSuccess(res, {
      data: {
        lead,
        activities,
        followUps,
        applications,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateLead(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return next(new AppError('Lead not found.', 404));

    assertLeadAccess(lead, req.user);

    const updates = req.validatedBody;
    const nextNormalizedPhone = updates.phone ? normalizePhone(updates.phone) : lead.normalizedPhone;
    const nextNormalizedEmail = updates.email
      ? String(updates.email).toLowerCase().trim()
      : lead.email;

    if (updates.phone || updates.email) {
      const duplicate = await Lead.findOne({
        _id: { $ne: lead._id },
        isArchived: false,
        $or: [{ normalizedPhone: nextNormalizedPhone }, { email: nextNormalizedEmail }],
      });
      if (duplicate) {
        const conflictLabel = buildConflictLabel(duplicate, nextNormalizedPhone, nextNormalizedEmail);
        return next(
          new AppError(
            `Duplicate entry not allowed: another active lead already uses this ${conflictLabel} (Ref: ${duplicate.leadId}).`,
            409
          )
        );
      }
    }

    if (updates.phone) {
      lead.phone = updates.phone;
      lead.normalizedPhone = nextNormalizedPhone;
    }

    const fields = [
      'fullName',
      'email',
      'country',
      'neetStatus',
      'neetScore',
      'qualification',
      'passingYear',
      'preferredUniversity',
      'message',
      'priority',
    ];
    for (const f of fields) {
      if (updates[f] !== undefined) lead[f] = updates[f];
    }
    if (updates.nextFollowUp !== undefined) {
      lead.nextFollowUp = updates.nextFollowUp ? new Date(updates.nextFollowUp) : null;
    }
    if (updates.lastContactedAt !== undefined) {
      lead.lastContactedAt = updates.lastContactedAt ? new Date(updates.lastContactedAt) : null;
    }

    await lead.save();

    await recordLeadActivity({
      leadId: lead._id,
      type: 'EDITED',
      description: `Lead details updated by ${req.user.name}.`,
      metadata: updates,
      performedBy: req.user._id,
    });

    const populated = await Lead.findById(lead._id).populate('assignedTo', 'name email role');
    return sendSuccess(res, {
      message: 'Lead updated successfully.',
      data: populated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateLeadStatus(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return next(new AppError('Lead not found.', 404));

    assertLeadAccess(lead, req.user);

    const { status, note } = req.validatedBody;
    if (!LEAD_STATUSES.includes(status)) {
      return next(new AppError('Invalid lead status.', 400));
    }

    const previousStatus = lead.status;
    lead.status = status;
    if (status !== 'New') {
      lead.lastContactedAt = new Date();
    }
    await lead.save();

    await recordLeadActivity({
      leadId: lead._id,
      type: 'STATUS_CHANGE',
      description: note
        ? `Status changed from "${previousStatus}" to "${status}". Note: ${note}`
        : `Status changed from "${previousStatus}" to "${status}".`,
      previousValue: previousStatus,
      newValue: status,
      performedBy: req.user._id,
    });

    await recordAudit({
      user: req.user,
      action: 'LEAD_STATUS_CHANGE',
      resourceType: 'Lead',
      resourceId: lead.leadId,
      details: { previousStatus, status },
      req,
    });

    const populated = await Lead.findById(lead._id).populate('assignedTo', 'name email role');
    return sendSuccess(res, {
      message: `Lead status updated to ${status}.`,
      data: populated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function assignLead(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return next(new AppError('Lead not found.', 404));

    const { assignedTo } = req.validatedBody;
    let assignee = null;
    if (assignedTo) {
      assignee = await User.findOne({ _id: assignedTo, isActive: true });
      if (!assignee) return next(new AppError('Selected counsellor not found or inactive.', 404));
    }

    const prevId = lead.assignedTo?.toString() || 'Unassigned';
    lead.assignedTo = assignee ? assignee._id : null;
    await lead.save();

    await recordLeadActivity({
      leadId: lead._id,
      type: 'ASSIGNMENT',
      description: assignee
        ? `Lead assigned to ${assignee.name} (${assignee.role}).`
        : 'Lead unassigned.',
      previousValue: prevId,
      newValue: assignee ? assignee.name : 'Unassigned',
      performedBy: req.user._id,
    });

    await recordAudit({
      user: req.user,
      action: 'LEAD_ASSIGNMENT',
      resourceType: 'Lead',
      resourceId: lead.leadId,
      details: { assignedTo: assignee?.email || null },
      req,
    });

    const populated = await Lead.findById(lead._id).populate('assignedTo', 'name email role');
    return sendSuccess(res, {
      message: assignee ? `Assigned to ${assignee.name}.` : 'Lead unassigned.',
      data: populated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function bulkAssignLeads(req, res, next) {
  try {
    const { leadIds, assignedTo } = req.validatedBody;
    const assignee = await User.findOne({ _id: assignedTo, isActive: true });
    if (!assignee) return next(new AppError('Selected counsellor not found or inactive.', 404));

    const leads = await Lead.find({ _id: { $in: leadIds } });
    await Lead.updateMany({ _id: { $in: leadIds } }, { $set: { assignedTo: assignee._id } });

    await Promise.all(
      leads.map((l) =>
        recordLeadActivity({
          leadId: l._id,
          type: 'ASSIGNMENT',
          description: `Bulk assigned to ${assignee.name} by ${req.user.name}.`,
          newValue: assignee.name,
          performedBy: req.user._id,
        })
      )
    );

    await recordAudit({
      user: req.user,
      action: 'LEAD_BULK_ASSIGN',
      resourceType: 'Lead',
      details: { count: leads.length, assignedTo: assignee.email },
      req,
    });

    return sendSuccess(res, {
      message: `${leads.length} lead(s) assigned to ${assignee.name}.`,
      data: { updatedCount: leads.length },
    });
  } catch (err) {
    return next(err);
  }
}

export async function addLeadNote(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return next(new AppError('Lead not found.', 404));

    assertLeadAccess(lead, req.user);

    const { note } = req.validatedBody;
    lead.lastContactedAt = new Date();
    await lead.save();

    const activity = await recordLeadActivity({
      leadId: lead._id,
      type: 'NOTE',
      description: note,
      performedBy: req.user._id,
    });

    const populated = await LeadActivity.findById(activity._id).populate('performedBy', 'name role');
    return sendSuccess(res, {
      status: 201,
      message: 'Note added to lead timeline.',
      data: populated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function convertLeadToStudent(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return next(new AppError('Lead not found.', 404));

    assertLeadAccess(lead, req.user);

    if (lead.convertedStudent) {
      return next(new AppError('This lead has already been converted into a student record.', 409));
    }

    const existingStudent = await Student.findOne({ lead: lead._id });
    if (existingStudent) {
      return next(new AppError('A student record already exists for this lead.', 409));
    }

    const { universityName, universityId, country, intake, pcbPercentage, remarks } = req.validatedBody;

    const studentId = await generateSequentialId(Student, 'studentId', 'STU');
    const applicationId = await generateSequentialId(Application, 'applicationId', 'APP');

    const student = await Student.create({
      studentId,
      lead: lead._id,
      fullName: lead.fullName,
      phone: lead.phone,
      normalizedPhone: lead.normalizedPhone || normalizePhone(lead.phone),
      email: lead.email,
      country: country || lead.country,
      university: universityId && mongoose.isValidObjectId(universityId) ? universityId : null,
      universityName,
      academicInfo: {
        qualification: lead.qualification,
        passingYear: lead.passingYear,
        neetStatus: lead.neetStatus,
        neetScore: lead.neetScore,
        pcbPercentage: pcbPercentage || '',
      },
      assignedCounsellor: lead.assignedTo || req.user._id,
      status: 'Active',
      notes: remarks || '',
    });

    const application = await Application.create({
      applicationId,
      student: student._id,
      lead: lead._id,
      university: universityId && mongoose.isValidObjectId(universityId) ? universityId : null,
      universityName,
      country: country || lead.country,
      intake: intake || 'September 2026',
      applicationStatus: 'Submitted',
      documentStatus: 'Pending',
      admissionStatus: 'Pending',
      assignedCounsellor: lead.assignedTo || req.user._id,
      remarks: remarks || '',
    });

    const previousStatus = lead.status;
    lead.status = 'Converted';
    lead.convertedStudent = student._id;
    lead.lastContactedAt = new Date();
    await lead.save();

    await recordLeadActivity({
      leadId: lead._id,
      type: 'CONVERTED',
      description: `Lead converted to Student (${student.studentId}) and Application (${application.applicationId}) for ${universityName}.`,
      previousValue: previousStatus,
      newValue: 'Converted',
      metadata: { studentId: student.studentId, applicationId: application.applicationId },
      performedBy: req.user._id,
    });

    await recordAudit({
      user: req.user,
      action: 'CONVERT_LEAD',
      resourceType: 'Student',
      resourceId: student.studentId,
      details: { leadId: lead.leadId, applicationId: application.applicationId },
      req,
    });

    return sendSuccess(res, {
      status: 201,
      message: `Lead converted to Student ${student.studentId} with Application ${application.applicationId}.`,
      data: { student, application },
    });
  } catch (err) {
    return next(err);
  }
}

export async function archiveOrDeleteLead(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return next(new AppError('Lead not found.', 404));

    const permanent = req.query.permanent === 'true';
    if (permanent) {
      await Promise.all([
        LeadActivity.deleteMany({ lead: lead._id }),
        FollowUp.deleteMany({ lead: lead._id }),
        Lead.deleteOne({ _id: lead._id }),
      ]);
      await recordAudit({
        user: req.user,
        action: 'DELETE_LEAD_PERMANENT',
        resourceType: 'Lead',
        resourceId: lead.leadId,
        req,
      });
      return sendSuccess(res, { message: `Lead ${lead.leadId} permanently deleted.` });
    }

    lead.isArchived = true;
    await lead.save();

    await recordLeadActivity({
      leadId: lead._id,
      type: 'ARCHIVED',
      description: `Lead archived by ${req.user.name}.`,
      performedBy: req.user._id,
    });

    await recordAudit({
      user: req.user,
      action: 'ARCHIVE_LEAD',
      resourceType: 'Lead',
      resourceId: lead.leadId,
      req,
    });

    return sendSuccess(res, { message: `Lead ${lead.leadId} archived.` });
  } catch (err) {
    return next(err);
  }
}
