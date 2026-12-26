import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import Fastify from 'fastify';
import { config, getLanAddresses, isPrivateLanIp } from './config/env.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { collaborationRoutes, flushAllRooms } from './modules/collaboration/yjs.ws.js';
import { componentsRoutes } from './modules/components/components.routes.js';
import { getDb } from './modules/database/db.js';
import { projectsRoutes } from './modules/projects/projects.routes.js';
const app = Fastify({ logger: true });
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
const shutdown = async () => {
    flushAllRooms();
    await app.close();
    process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
await app.listen({ port: config.port, host: config.host });
const lanIps = getLanAddresses();
console.log(`Studio Host running locally at http://localhost:${config.port}`);
for (const ip of lanIps) {
    console.log(`LAN teammates can connect via http://${ip}:${config.port}`);
}
