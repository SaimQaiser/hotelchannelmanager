import { PrismaClient } from '@prisma/client';
import { isDev } from './env';

/**
 * Reuse a single PrismaClient across the process. In dev, store it on the
 * global object so hot-reload (tsx watch) doesn't open a new pool each reload.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: isDev ? ['warn', 'error'] : ['error'],
  });

if (isDev) globalForPrisma.prisma = prisma;

export async function disconnectPrisma(): Promise<void> {
  await prisma.$disconnect();
}
