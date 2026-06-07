import { Router } from 'express';
import * as roomController from './room.controller';
import { createRoomSchema, updateRoomSchema, roomIdParamSchema } from './room.schema';
import { validate } from '../../middleware/validate';
import { authMiddleware } from '../../middleware/authMiddleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

router.use(authMiddleware);

router.get('/', asyncHandler(roomController.list));
router.post('/', validate({ body: createRoomSchema }), asyncHandler(roomController.create));
router.put(
  '/:id',
  validate({ params: roomIdParamSchema, body: updateRoomSchema }),
  asyncHandler(roomController.update),
);
router.delete(
  '/:id',
  validate({ params: roomIdParamSchema }),
  asyncHandler(roomController.remove),
);

export default router;
