import { Router } from 'express';
import * as authController from './auth.controller';
import { loginSchema, registerSchema } from './auth.schema';
import { validate } from '../../middleware/validate';
import { authMiddleware } from '../../middleware/authMiddleware';
import { authRateLimiter } from '../../middleware/rateLimitMiddleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

// Stricter rate limit on all auth endpoints (brute-force protection).
router.use(authRateLimiter);

router.post('/register', validate({ body: registerSchema }), asyncHandler(authController.register));
router.post('/login', validate({ body: loginSchema }), asyncHandler(authController.login));

// Current authenticated user (used by the frontend to bootstrap the session).
router.get('/me', authMiddleware, asyncHandler(authController.me));

export default router;
