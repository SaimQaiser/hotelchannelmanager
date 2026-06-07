import { Router } from 'express';
import * as hotelController from './hotel.controller';
import { createHotelSchema, updateHotelSchema, hotelIdParamSchema } from './hotel.schema';
import { validate } from '../../middleware/validate';
import { authMiddleware } from '../../middleware/authMiddleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

router.use(authMiddleware);

router.get('/', asyncHandler(hotelController.list));
router.post('/', validate({ body: createHotelSchema }), asyncHandler(hotelController.create));
router.put(
  '/:id',
  validate({ params: hotelIdParamSchema, body: updateHotelSchema }),
  asyncHandler(hotelController.update),
);
router.delete(
  '/:id',
  validate({ params: hotelIdParamSchema }),
  asyncHandler(hotelController.remove),
);

export default router;
