import { Router } from 'express';
import {
  addLeadNote,
  archiveOrDeleteLead,
  assignLead,
  bulkAssignLeads,
  convertLeadToStudent,
  createLead,
  exportLeadsCsv,
  getLeadById,
  getLeads,
  updateLead,
  updateLeadStatus,
} from '../controllers/leadController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { publicLeadRateLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import {
  assignLeadSchema,
  bulkAssignSchema,
  convertLeadSchema,
  createLeadSchema,
  leadNoteSchema,
  updateLeadSchema,
  updateLeadStatusSchema,
} from '../validators/schemas.js';

const router = Router();

// Public centralized lead intake endpoint (every website form submits here)
router.post('/', publicLeadRateLimiter, validateBody(createLeadSchema), createLead);

// Protected CRM lead management endpoints
router.use(authenticate);

router.get('/', getLeads);
router.get('/export', authorizeRoles('ADMIN', 'MANAGER'), exportLeadsCsv);
router.patch('/bulk-assign', authorizeRoles('ADMIN', 'MANAGER'), validateBody(bulkAssignSchema), bulkAssignLeads);
router.get('/:id', getLeadById);
router.patch('/:id', validateBody(updateLeadSchema), updateLead);
router.patch('/:id/status', validateBody(updateLeadStatusSchema), updateLeadStatus);
router.patch('/:id/assign', authorizeRoles('ADMIN', 'MANAGER'), validateBody(assignLeadSchema), assignLead);
router.post('/:id/notes', validateBody(leadNoteSchema), addLeadNote);
router.post('/:id/convert', validateBody(convertLeadSchema), convertLeadToStudent);
router.delete('/:id', authorizeRoles('ADMIN', 'MANAGER'), archiveOrDeleteLead);

export default router;
