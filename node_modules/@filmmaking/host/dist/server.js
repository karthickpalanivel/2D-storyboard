import { buildApp } from './app.js';
import { config, getLanAddresses } from './config/env.js';
import { flushAllRooms } from './modules/collaboration/yjs.ws.js';
const app = await buildApp({ logger: true });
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
