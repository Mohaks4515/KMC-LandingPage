import { WebsiteContent } from '../models/WebsiteContent.js';
import { AuditLog } from '../models/AuditLog.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { recordAudit } from '../utils/audit.js';

export async function getWebsiteContent(req, res, next) {
  try {
    const content = await WebsiteContent.findOne({ key: 'global' }).lean();
    if (!content) {
      return next(new AppError('Website content not initialized.', 404));
    }
    return sendSuccess(res, { data: content });
  } catch (err) {
    return next(err);
  }
}

export async function updateWebsiteContent(req, res, next) {
  try {
    const updates = { ...req.body, updatedBy: req.user._id };
    delete updates._id;
    delete updates.key;

    const content = await WebsiteContent.findOneAndUpdate(
      { key: 'global' },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!content) {
      return next(new AppError('Website content not found.', 404));
    }

    await recordAudit({
      user: req.user,
      action: 'UPDATE_WEBSITE_CONTENT',
      resourceType: 'WebsiteContent',
      resourceId: 'global',
      details: { updatedKeys: Object.keys(req.body) },
      req,
    });

    return sendSuccess(res, {
      message: 'Website content and settings updated.',
      data: content,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAuditLogs(req, res, next) {
  try {
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 40));
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(limit).lean();
    return sendSuccess(res, { data: logs });
  } catch (err) {
    return next(err);
  }
}
