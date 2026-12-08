import { Router } from 'express';
import { getAuditLogs, getWebsiteContent, updateWebsiteContent } from '../controllers/contentController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', getWebsiteContent);
router.patch('/', authenticate, authorizeRoles('ADMIN'), updateWebsiteContent);
router.get('/audit-logs', authenticate, authorizeRoles('ADMIN'), getAuditLogs);

export default router;
