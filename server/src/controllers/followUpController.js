import { FollowUp } from '../models/FollowUp.js';
import { Lead } from '../models/Lead.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { recordLeadActivity } from '../utils/audit.js';

export async function createFollowUp(req, res, next) {
  try {
    const { leadId, assignedTo, scheduledAt, type, notes } = req.validatedBody;
    const lead = await Lead.findById(leadId);
    if (!lead) return next(new AppError('Lead not found.', 404));

    if (req.user.role === 'COUNSELLOR') {
      if (lead.assignedTo?.toString() !== req.user._id.toString()) {
        return next(new AppError('You can only schedule follow-ups for leads assigned to you.', 403));
      }
    }

    const assigneeId =
      req.user.role === 'COUNSELLOR'
        ? req.user._id
        : assignedTo || lead.assignedTo || req.user._id;

    const scheduledDate = new Date(scheduledAt);
    if (Number.isNaN(scheduledDate.getTime())) {
      return next(new AppError('Invalid follow-up date/time.', 400));
    }

    const followUp = await FollowUp.create({
      lead: lead._id,
      assignedTo: assigneeId,
      scheduledAt: scheduledDate,
      type,
      status: 'Pending',
      notes: notes || '',
      createdBy: req.user._id,
    });

    lead.nextFollowUp = scheduledDate;
    await lead.save();

    await recordLeadActivity({
      leadId: lead._id,
      type: 'FOLLOWUP_SCHEDULED',
      description: `${type} follow-up scheduled for ${scheduledDate.toLocaleString('en-IN')}.`,
      newValue: scheduledDate.toISOString(),
      performedBy: req.user._id,
    });

    const populated = await FollowUp.findById(followUp._id)
      .populate('lead', 'leadId fullName phone country status')
      .populate('assignedTo', 'name email role');

    return sendSuccess(res, {
      status: 201,
      message: 'Follow-up scheduled successfully.',
      data: populated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getFollowUps(req, res, next) {
  try {
    const { bucket = 'all', status = '', page = '1', limit = '25' } = req.query;
    const filter = {};

    if (req.user.role === 'COUNSELLOR') {
      filter.assignedTo = req.user._id;
    }

    const now = new Date();
    if (bucket === 'overdue') {
      filter.status = 'Pending';
      filter.scheduledAt = { $lt: now };
    } else if (bucket === 'pending') {
      filter.status = 'Pending';
      filter.scheduledAt = { $gte: now };
    } else if (bucket === 'completed') {
      filter.status = 'Completed';
    } else if (status) {
      filter.status = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));

    const [items, total] = await Promise.all([
      FollowUp.find(filter)
        .populate('lead', 'leadId fullName phone email country status priority')
        .populate('assignedTo', 'name email role')
        .sort({ scheduledAt: bucket === 'completed' ? -1 : 1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      FollowUp.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      data: items,
      meta: { total, page: pageNum, limit: limitNum, totalPages: Math.max(1, Math.ceil(total / limitNum)) },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateFollowUp(req, res, next) {
  try {
    const followUp = await FollowUp.findById(req.params.id);
    if (!followUp) return next(new AppError('Follow-up not found.', 404));

    if (
      req.user.role === 'COUNSELLOR' &&
      followUp.assignedTo?.toString() !== req.user._id.toString()
    ) {
      return next(new AppError('You can only update your own follow-ups.', 403));
    }

    const updates = req.validatedBody;
    if (updates.scheduledAt) followUp.scheduledAt = new Date(updates.scheduledAt);
    if (updates.type) followUp.type = updates.type;
    if (updates.notes !== undefined) followUp.notes = updates.notes;
    if (updates.outcome !== undefined) followUp.outcome = updates.outcome;
    if (updates.assignedTo && req.user.role !== 'COUNSELLOR') {
      followUp.assignedTo = updates.assignedTo;
    }
    if (updates.status) {
      followUp.status = updates.status;
      if (updates.status === 'Completed') {
        followUp.completedAt = new Date();
        await Lead.findByIdAndUpdate(followUp.lead, { lastContactedAt: new Date() });
        await recordLeadActivity({
          leadId: followUp.lead,
          type: 'FOLLOWUP_COMPLETED',
          description: `Follow-up (${followUp.type}) marked completed.${updates.outcome ? ` Outcome: ${updates.outcome}` : ''}`,
          performedBy: req.user._id,
        });
      }
    }

    await followUp.save();
    const populated = await FollowUp.findById(followUp._id)
      .populate('lead', 'leadId fullName phone country status')
      .populate('assignedTo', 'name email role');

    return sendSuccess(res, {
      message: 'Follow-up updated.',
      data: populated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteFollowUp(req, res, next) {
  try {
    const followUp = await FollowUp.findById(req.params.id);
    if (!followUp) return next(new AppError('Follow-up not found.', 404));

    if (
      req.user.role === 'COUNSELLOR' &&
      followUp.assignedTo?.toString() !== req.user._id.toString()
    ) {
      return next(new AppError('Permission denied.', 403));
    }

    await FollowUp.deleteOne({ _id: followUp._id });
    return sendSuccess(res, { message: 'Follow-up removed.' });
  } catch (err) {
    return next(err);
  }
}
