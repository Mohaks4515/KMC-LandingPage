import { Router } from 'express';
import { getDashboardAnalytics, getDashboardStats } from '../controllers/dashboardController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/stats', getDashboardStats);
router.get('/analytics', getDashboardAnalytics);

export default router;
