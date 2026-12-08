import { Router } from 'express';
import {
  createApplication,
  getApplications,
  updateApplication,
} from '../controllers/applicationController.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { createApplicationSchema, updateApplicationSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.get('/', getApplications);
router.post('/', validateBody(createApplicationSchema), createApplication);
router.patch('/:id', validateBody(updateApplicationSchema), updateApplication);

export default router;
