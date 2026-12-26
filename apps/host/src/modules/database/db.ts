import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { config } from '../../config/env.js';
import { STARTER_COMPONENTS } from '../components/starter-svgs.js';

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const targetPath = process.env.DB_PATH ?? config.dbPath;
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const db = new DatabaseSync(targetPath);

  // Enable WAL mode for concurrent reads and serialized writes
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA synchronous = NORMAL;');

  runMigrations(db);
  seedStarterComponents(db);

  dbInstance = db;
  return db;
}

export function closeDb(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

function runMigrations(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'editor',
      cursor_color TEXT NOT NULL DEFAULT '#3b82f6',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      revoked_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      aspect_ratio TEXT NOT NULL DEFAULT '16:9',
      owner_id TEXT NOT NULL REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS project_members (
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role TEXT NOT NULL DEFAULT 'editor',
      PRIMARY KEY (project_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS acts (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS sequences (
      id TEXT PRIMARY KEY,
      act_id TEXT NOT NULL REFERENCES acts(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS scenes (
      id TEXT PRIMARY KEY,
      sequence_id TEXT NOT NULL REFERENCES sequences(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS storyboard_frames (
      id TEXT PRIMARY KEY,
      scene_id TEXT NOT NULL REFERENCES scenes(id) ON DELETE CASCADE,
      shot_number TEXT NOT NULL DEFAULT '1',
      shot_size TEXT NOT NULL DEFAULT 'MS',
      camera_move TEXT NOT NULL DEFAULT 'Static',
      duration_sec REAL NOT NULL DEFAULT 3.0,
      notes TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      x REAL NOT NULL DEFAULT 60,
      y REAL NOT NULL DEFAULT 60
    );

    CREATE TABLE IF NOT EXISTS components (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Props',
      svg_content TEXT NOT NULL,
      view_box TEXT NOT NULL DEFAULT '0 0 120 120',
      created_by TEXT REFERENCES users(id),
      is_builtin INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS document_snapshots (
      scene_id TEXT PRIMARY KEY REFERENCES scenes(id) ON DELETE CASCADE,
      yjs_state BLOB NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      action TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT,
      details TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function seedStarterComponents(db: DatabaseSync): void {
  const row = db.prepare('SELECT COUNT(*) as cnt FROM components').get() as { cnt: number };
  if (row.cnt > 0) return;

  const insert = db.prepare(`
    INSERT INTO components (id, name, category, svg_content, view_box, is_builtin)
    VALUES (?, ?, ?, ?, ?, 1)
  `);

  for (const comp of STARTER_COMPONENTS) {
    insert.run(comp.id, comp.name, comp.category, comp.svgContent, comp.viewBox);
  }
}

export function logAudit(
  db: DatabaseSync,
  userId: string | null,
  action: string,
  targetType: string,
  targetId: string | null,
  details?: string
): void {
  const id = crypto.randomUUID();
  db.prepare(
    'INSERT INTO audit_logs (id, user_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, userId, action, targetType, targetId, details ?? null);
}
