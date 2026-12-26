import crypto from 'node:crypto';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { config } from '../../config/env.js';
import { getDb, logAudit } from '../database/db.js';

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  role: string;
  cursorColor: string;
}

const registerSchema = z.object({
  username: z.string().trim().min(2).max(32),
  displayName: z.string().trim().min(1).max(64).optional(),
  password: z.string().min(4).max(128),
  cursorColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

const loginSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function getSessionUser(req: FastifyRequest): AuthUser | null {
  const sessionId = req.cookies?.studio_session;
  if (!sessionId) return null;

  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.username, u.display_name, u.role, u.cursor_color, s.expires_at, s.revoked_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.id = ?`
    )
    .get(sessionId) as
    | {
        id: string;
        username: string;
        display_name: string;
        role: string;
        cursor_color: string;
        expires_at: string;
        revoked_at: string | null;
      }
    | undefined;

  if (!row || row.revoked_at) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;

  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    cursorColor: row.cursor_color,
  };
}

export function requireAuth(req: FastifyRequest, reply: FastifyReply): AuthUser | null {
  const user = getSessionUser(req);
  if (!user) {
    reply.code(401).send({ error: 'Authentication required' });
    return null;
  }
  return user;
}

function issueSession(reply: FastifyReply, userId: string): void {
  const db = getDb();
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + config.sessionTtlMs).toISOString();

  db.prepare('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)').run(
    sessionId,
    userId,
    expiresAt
  );

  reply.setCookie('studio_session', sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: Math.floor(config.sessionTtlMs / 1000),
  });
}

export async function authRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/auth/me', async (req, reply) => {
    const user = getSessionUser(req);
    if (!user) return reply.code(401).send({ user: null });
    return { user };
  });

  app.post('/api/auth/register', async (req, reply) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }

    const { username, displayName, password, cursorColor } = parsed.data;
    const db = getDb();

    const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (existing) {
      return reply.code(409).send({ error: 'Username already exists' });
    }

    const totalUsers = (db.prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number }).cnt;
    const id = crypto.randomUUID();
    const role = totalUsers === 0 ? 'director' : 'editor';
    const colorPalette = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
    const assignedColor = cursorColor ?? colorPalette[totalUsers % colorPalette.length];

    db.prepare(
      'INSERT INTO users (id, username, display_name, password_hash, role, cursor_color) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(id, username, displayName ?? username, hashPassword(password), role, assignedColor);

    logAudit(db, id, 'USER_REGISTER', 'user', id, `Registered ${username}`);
    issueSession(reply, id);

    return reply.code(201).send({
      user: {
        id,
        username,
        displayName: displayName ?? username,
        role,
        cursorColor: assignedColor,
      },
    });
  });

  app.post('/api/auth/login', async (req, reply) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid credentials payload' });
    }

    const { username, password } = parsed.data;
    const db = getDb();
    const user = db
      .prepare(
        'SELECT id, username, display_name, password_hash, role, cursor_color FROM users WHERE username = ?'
      )
      .get(username) as
      | {
          id: string;
          username: string;
          display_name: string;
          password_hash: string;
          role: string;
          cursor_color: string;
        }
      | undefined;

    if (!user || !verifyPassword(password, user.password_hash)) {
      return reply.code(401).send({ error: 'Invalid username or password' });
    }

    issueSession(reply, user.id);
    logAudit(db, user.id, 'USER_LOGIN', 'user', user.id);

    return {
      user: {
        id: user.id,
        username: user.username,
        displayName: user.display_name,
        role: user.role,
        cursorColor: user.cursor_color,
      },
    };
  });

  app.post('/api/auth/logout', async (req, reply) => {
    const sessionId = req.cookies?.studio_session;
    if (sessionId) {
      const db = getDb();
      db.prepare("UPDATE sessions SET revoked_at = datetime('now') WHERE id = ?").run(sessionId);
    }
    reply.clearCookie('studio_session', { path: '/' });
    return { ok: true };
  });
}
