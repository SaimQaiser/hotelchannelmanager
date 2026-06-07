import { Router } from 'express';
import * as bookingController from './booking.controller';
import { authMiddleware } from '../../middleware/authMiddleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

router.use(authMiddleware);

router.get('/', asyncHandler(bookingController.list));

export default router;
