import { Router } from 'express';
import * as dashboardController from './dashboard.controller';
import { authMiddleware } from '../../middleware/authMiddleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

router.use(authMiddleware);

router.get('/stats', asyncHandler(dashboardController.stats));
router.get('/activity', asyncHandler(dashboardController.activity));
router.get('/overview', asyncHandler(dashboardController.overview));
router.post('/sync', asyncHandler(dashboardController.sync));

export default router;
