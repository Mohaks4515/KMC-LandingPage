import { Router } from 'express';
import mongoose from 'mongoose';
import authRoutes from './authRoutes.js';
import leadRoutes from './leadRoutes.js';
import followUpRoutes from './followUpRoutes.js';
import studentRoutes from './studentRoutes.js';
import applicationRoutes from './applicationRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import userRoutes from './userRoutes.js';
import catalogRoutes from './catalogRoutes.js';
import contentRoutes from './contentRoutes.js';
import { sendSuccess } from '../utils/apiResponse.js';

const router = Router();

router.get('/health', (req, res) => {
  const readyStateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return sendSuccess(res, {
    message: 'KMC Edutech API is healthy',
    data: {
      status: 'ok',
      database: readyStateMap[mongoose.connection.readyState] || 'unknown',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/auth', authRoutes);
router.use('/leads', leadRoutes);
router.use('/followups', followUpRoutes);
router.use('/students', studentRoutes);
router.use('/applications', applicationRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/users', userRoutes);
router.use('/catalog', catalogRoutes);
router.use('/content', contentRoutes);

export default router;
