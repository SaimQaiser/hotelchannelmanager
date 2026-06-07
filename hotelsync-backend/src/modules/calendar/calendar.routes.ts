import { Router } from 'express';
import * as calendarController from './calendar.controller';
import { createSourceSchema, sourceIdParamSchema } from './calendar.schema';
import { validate } from '../../middleware/validate';
import { authMiddleware } from '../../middleware/authMiddleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

router.use(authMiddleware);

router.get('/', asyncHandler(calendarController.list));
router.post('/', validate({ body: createSourceSchema }), asyncHandler(calendarController.create));
// /sync-all must be declared before /:id/sync so it isn't shadowed by the param route
router.post('/sync-all', asyncHandler(calendarController.syncAll));
router.delete(
  '/:id',
  validate({ params: sourceIdParamSchema }),
  asyncHandler(calendarController.remove),
);
router.post(
  '/:id/sync',
  validate({ params: sourceIdParamSchema }),
  asyncHandler(calendarController.sync),
);

export default router;
