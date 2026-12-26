import * as Y from 'yjs';
import { getSessionUser } from '../auth/auth.routes.js';
import { getDb } from '../database/db.js';
const rooms = new Map();
const globalSockets = new Set();
function getOrCreateRoom(sceneId) {
    const existing = rooms.get(sceneId);
    if (existing)
        return existing;
    const doc = new Y.Doc();
    const db = getDb();
    const snap = db
        .prepare('SELECT yjs_state FROM document_snapshots WHERE scene_id = ?')
        .get(sceneId);
    if (snap?.yjs_state) {
        Y.applyUpdate(doc, new Uint8Array(snap.yjs_state));
    }
    const room = {
        sceneId,
        doc,
        clients: new Set(),
        dirty: false,
        flushTimer: null,
    };
    doc.on('update', (update, origin) => {
        room.dirty = true;
        const payload = JSON.stringify({
            type: 'yjs:update',
            update: Array.from(update),
        });
        for (const client of room.clients) {
            if (client !== origin && client.readyState === 1) {
                client.send(payload);
            }
        }
        if (!room.flushTimer) {
            room.flushTimer = setTimeout(() => {
                flushRoomToDb(room);
            }, 1500);
        }
    });
    rooms.set(sceneId, room);
    return room;
}
function flushRoomToDb(room) {
    if (room.flushTimer) {
        clearTimeout(room.flushTimer);
        room.flushTimer = null;
    }
    if (!room.dirty)
        return;
    const db = getDb();
    const state = Y.encodeStateAsUpdate(room.doc);
    db.prepare(`INSERT INTO document_snapshots (scene_id, yjs_state, updated_at)
     VALUES (?, ?, datetime('now'))
     ON CONFLICT(scene_id) DO UPDATE SET yjs_state = excluded.yjs_state, updated_at = datetime('now')`).run(room.sceneId, Buffer.from(state));
    room.dirty = false;
}
export function flushAllRooms() {
    for (const room of rooms.values()) {
        flushRoomToDb(room);
    }
}
export function broadcastGlobalEvent(event) {
    const msg = JSON.stringify(event);
    for (const sock of globalSockets) {
        if (sock.readyState === 1) {
            sock.send(msg);
        }
    }
}
export async function collaborationRoutes(app) {
    app.get('/ws/scene/:sceneId', { websocket: true }, (socket, req) => {
        const user = getSessionUser(req);
        if (!user) {
            socket.close(4001, 'Unauthorized');
            return;
        }
        const { sceneId } = req.params;
        const room = getOrCreateRoom(sceneId);
        room.clients.add(socket);
        globalSockets.add(socket);
        // Send initial full Yjs state on connect
        const fullState = Y.encodeStateAsUpdate(room.doc);
        socket.send(JSON.stringify({
            type: 'yjs:sync',
            update: Array.from(fullState),
        }));
        socket.on('message', (raw) => {
            try {
                const msg = JSON.parse(raw.toString());
                if (msg.type === 'yjs:update' && Array.isArray(msg.update)) {
                    Y.applyUpdate(room.doc, new Uint8Array(msg.update), socket);
                }
                else if (msg.type === 'awareness' && msg.cursor) {
                    const awarenessMsg = JSON.stringify({
                        type: 'awareness',
                        userId: user.id,
                        displayName: user.displayName,
                        cursorColor: user.cursorColor,
                        cursor: msg.cursor,
                    });
                    for (const client of room.clients) {
                        if (client !== socket && client.readyState === 1) {
                            client.send(awarenessMsg);
                        }
                    }
                }
            }
            catch {
                // Ignore malformed frames
            }
        });
        socket.on('close', () => {
            room.clients.delete(socket);
            globalSockets.delete(socket);
            if (room.clients.size === 0) {
                flushRoomToDb(room);
            }
        });
    });
}
