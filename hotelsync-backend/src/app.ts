import express, { type Express, type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { env } from './config/env';
import { logger } from './config/logger';
import { globalRateLimiter } from './middleware/rateLimitMiddleware';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

import authRoutes from './modules/auth/auth.routes';
import hotelRoutes from './modules/hotel/hotel.routes';
import roomRoutes from './modules/room/room.routes';
import calendarRoutes from './modules/calendar/calendar.routes';
import bookingRoutes from './modules/booking/booking.routes';
import conflictRoutes from './modules/conflict/conflict.routes';
import dashboardRoutes from './modules/dashboard/dashboard.routes';

export function createApp(): Express {
  const app = express();

  // Trust the first proxy hop so express-rate-limit sees real client IPs
  // behind a load balancer / reverse proxy.
  app.set('trust proxy', 1);

  // Security headers
  app.use(helmet());

  // CORS for the frontend dashboard
  app.use(
    cors({
      origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    }),
  );

  // Body parsing
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Request logging
  app.use(pinoHttp({ logger, autoLogging: env.NODE_ENV !== 'test' }));

  // Health checks (excluded from rate limiting)
  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
  });
  app.get('/', (_req: Request, res: Response) => {
    res.json({ name: 'HotelSync API', version: '1.0.0', docs: '/api' });
  });

  // Global rate limit: 100 requests / 15 min / IP, applied to the API surface.
  app.use('/api', globalRateLimiter);

  // API routes (matches the frontend base URL http://localhost:5000/api)
  app.use('/api/auth', authRoutes);
  app.use('/api/hotels', hotelRoutes);
  app.use('/api/rooms', roomRoutes);
  app.use('/api/calendar-sources', calendarRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/conflicts', conflictRoutes);
  app.use('/api/dashboard', dashboardRoutes);

  // 404 + centralized error handler (must be last)
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
