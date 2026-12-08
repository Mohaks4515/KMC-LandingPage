import { AuditLog } from '../models/AuditLog.js';
import { LeadActivity } from '../models/LeadActivity.js';

export async function recordAudit({
  user = null,
  action,
  resourceType,
  resourceId = '',
  details = null,
  req = null,
}) {
  try {
    await AuditLog.create({
      actor: user?._id || null,
      actorEmail: user?.email || 'public',
      actorRole: user?.role || 'PUBLIC',
      action,
      resourceType,
      resourceId: String(resourceId || ''),
      details,
      ipAddress: req?.ip || req?.headers?.['x-forwarded-for'] || '',
    });
  } catch (err) {
    console.error('[AuditLog] Failed to write audit log:', err.message);
  }
}

export async function recordLeadActivity({
  leadId,
  type,
  description,
  previousValue = '',
  newValue = '',
  metadata = null,
  performedBy = null,
}) {
  return LeadActivity.create({
    lead: leadId,
    type,
    description,
    previousValue,
    newValue,
    metadata,
    performedBy,
  });
}
