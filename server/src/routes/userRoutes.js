import { Router } from 'express';
import { createUser, deleteUser, getUsers, updateUser } from '../controllers/userController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { createUserSchema, updateUserSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

router.get('/', authorizeRoles('ADMIN', 'MANAGER'), getUsers);
router.post('/', authorizeRoles('ADMIN'), validateBody(createUserSchema), createUser);
router.patch('/:id', authorizeRoles('ADMIN'), validateBody(updateUserSchema), updateUser);
router.delete('/:id', authorizeRoles('ADMIN'), deleteUser);

export default router;
