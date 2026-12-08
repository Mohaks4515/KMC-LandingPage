import { Router } from 'express';
import { createStudent, getStudentById, getStudents } from '../controllers/studentController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', getStudents);
router.post('/', createStudent);
router.get('/:id', getStudentById);

export default router;
