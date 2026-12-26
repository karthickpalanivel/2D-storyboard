import type { FastifyInstance } from 'fastify';
import * as Y from 'yjs';
import { getSessionUser } from '../auth/auth.routes.js';
import { getDb } from '../database/db.js';

interface SocketLike {
  readyState: number;
  send(data: string): void;
  close(code?: number, reason?: string): void;
  on(event: string, listener: (arg: Buffer | string) => void): void;
}

interface Room {
  sceneId: string;
  doc: Y.Doc;
  clients: Set<SocketLike>;
  dirty: boolean;
  flushTimer: NodeJS.Timeout | null;
}

const rooms = new Map<string, Room>();
const globalSockets = new Set<SocketLike>();

function getOrCreateRoom(sceneId: string): Room {
  const existing = rooms.get(sceneId);
  if (existing) return existing;

  const doc = new Y.Doc();
  const db = getDb();
  const snap = db
    .prepare('SELECT yjs_state FROM document_snapshots WHERE scene_id = ?')
    .get(sceneId) as { yjs_state: Uint8Array } | undefined;

  if (snap?.yjs_state) {
    Y.applyUpdate(doc, new Uint8Array(snap.yjs_state));
  }

  const room: Room = {
    sceneId,
    doc,
    clients: new Set(),
    dirty: false,
    flushTimer: null,
  };

  doc.on('update', (update: Uint8Array, origin: unknown) => {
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

function flushRoomToDb(room: Room): void {
  if (room.flushTimer) {
    clearTimeout(room.flushTimer);
    room.flushTimer = null;
  }
  if (!room.dirty) return;

  const db = getDb();
  const state = Y.encodeStateAsUpdate(room.doc);
  db.prepare(
    `INSERT INTO document_snapshots (scene_id, yjs_state, updated_at)
     VALUES (?, ?, datetime('now'))
     ON CONFLICT(scene_id) DO UPDATE SET yjs_state = excluded.yjs_state, updated_at = datetime('now')`
  ).run(room.sceneId, Buffer.from(state));

  room.dirty = false;
}

export function flushAllRooms(): void {
  for (const room of rooms.values()) {
    flushRoomToDb(room);
  }
}

export function broadcastGlobalEvent(event: Record<string, unknown>): void {
  const msg = JSON.stringify(event);
  for (const sock of globalSockets) {
    if (sock.readyState === 1) {
      sock.send(msg);
    }
  }
}

export async function collaborationRoutes(app: FastifyInstance): Promise<void> {
  app.get('/ws/scene/:sceneId', { websocket: true }, (socket, req) => {
    const user = getSessionUser(req);
    if (!user) {
      socket.close(4001, 'Unauthorized');
      return;
    }

    const { sceneId } = req.params as { sceneId: string };
    const room = getOrCreateRoom(sceneId);
    room.clients.add(socket);
    globalSockets.add(socket);

    // Send initial full Yjs state on connect
    const fullState = Y.encodeStateAsUpdate(room.doc);
    socket.send(
      JSON.stringify({
        type: 'yjs:sync',
        update: Array.from(fullState),
      })
    );

    socket.on('message', (raw: Buffer | string) => {
      try {
        const msg = JSON.parse(raw.toString()) as {
          type: string;
          update?: number[];
          cursor?: { x: number; y: number; selectedId?: string | null };
        };

        if (msg.type === 'yjs:update' && Array.isArray(msg.update)) {
          Y.applyUpdate(room.doc, new Uint8Array(msg.update), socket);
        } else if (msg.type === 'awareness' && msg.cursor) {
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
      } catch {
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
