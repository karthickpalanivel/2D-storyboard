import path from 'node:path';
import os from 'node:os';
export const config = {
    port: Number(process.env.PORT ?? 3001),
    host: process.env.HOST ?? '0.0.0.0',
    dbPath: process.env.DB_PATH ?? path.resolve(process.cwd(), 'data', 'storyboard.db'),
    sessionTtlMs: 1000 * 60 * 60 * 24 * 7, // 7 days
};
/**
 * Checks whether a remote IP address belongs to localhost or an RFC-1918 private LAN subnet.
 * Ensures only teammates on the host network can access the on-premises studio server.
 */
export function isPrivateLanIp(rawIp) {
    if (!rawIp)
        return false;
    const ip = rawIp.replace(/^::ffff:/, '');
    if (ip === '127.0.0.1' || ip === '::1' || ip === 'localhost')
        return true;
    if (ip.startsWith('10.'))
        return true;
    if (ip.startsWith('192.168.'))
        return true;
    const match172 = /^172\.(\d+)\./.exec(ip);
    if (match172) {
        const secondOctet = Number(match172[1]);
        return secondOctet >= 16 && secondOctet <= 31;
    }
    return false;
}
export function getLanAddresses() {
    const interfaces = os.networkInterfaces();
    const ips = [];
    for (const entries of Object.values(interfaces)) {
        if (!entries)
            continue;
        for (const entry of entries) {
            if (entry.family === 'IPv4' && !entry.internal) {
                ips.push(entry.address);
            }
        }
    }
    return ips;
}
