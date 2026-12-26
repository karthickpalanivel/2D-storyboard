import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import Fastify, { type FastifyInstance } from 'fastify';
import { getLanAddresses, isPrivateLanIp } from './config/env.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { collaborationRoutes } from './modules/collaboration/yjs.ws.js';
import { componentsRoutes } from './modules/components/components.routes.js';
import { getDb } from './modules/database/db.js';
import { projectsRoutes } from './modules/projects/projects.routes.js';

export async function buildApp(options?: { logger?: boolean }): Promise<FastifyInstance> {
  const app = Fastify({ logger: options?.logger ?? false });

  await app.register(cookie);
  await app.register(cors, {
    origin: true,
    credentials: true,
  });
  await app.register(websocket);

  // Enforce host-network-only (LAN / localhost) access
  app.addHook('onRequest', async (req, reply) => {
    if (!isPrivateLanIp(req.ip)) {
      return reply.code(403).send({ error: 'Access restricted to local studio network' });
    }
  });

  app.get('/api/health', async () => ({
    status: 'ok',
    lanAddresses: getLanAddresses(),
  }));

  await app.register(authRoutes);
  await app.register(projectsRoutes);
  await app.register(componentsRoutes);
  await app.register(collaborationRoutes);

  // Initialize SQLite & seed starter SVGs on boot
  getDb();

  return app;
}
