import { Router } from 'express';
import {
  createFollowUp,
  deleteFollowUp,
  getFollowUps,
  updateFollowUp,
} from '../controllers/followUpController.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { createFollowUpSchema, updateFollowUpSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.get('/', getFollowUps);
router.post('/', validateBody(createFollowUpSchema), createFollowUp);
router.patch('/:id', validateBody(updateFollowUpSchema), updateFollowUp);
router.delete('/:id', deleteFollowUp);

export default router;
