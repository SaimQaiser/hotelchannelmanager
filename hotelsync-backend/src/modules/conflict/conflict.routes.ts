import { Router } from 'express';
import * as conflictController from './conflict.controller';
import { authMiddleware } from '../../middleware/authMiddleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

router.use(authMiddleware);

router.get('/', asyncHandler(conflictController.list));

export default router;
