import crypto from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.routes.js';
import { getDb, logAudit } from '../database/db.js';

const createProjectSchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().max(500).optional(),
  aspectRatio: z.enum(['16:9', '2.39:1', '9:16']).default('16:9'),
});

const createGroupSchema = z.object({
  type: z.enum(['act', 'sequence', 'scene']),
  parentId: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(80),
});

export async function projectsRoutes(app: FastifyInstance): Promise<void> {
  // List all projects on the local studio host
  app.get('/api/projects', async (req, reply) => {
    const user = requireAuth(req, reply);
    if (!user) return;

    const db = getDb();
    const projects = db
      .prepare(
        `SELECT p.id, p.name, p.description, p.aspect_ratio, p.owner_id, p.created_at, p.updated_at,
                u.display_name as owner_name
         FROM projects p
         JOIN users u ON u.id = p.owner_id
         ORDER BY p.updated_at DESC`
      )
      .all();

    return { projects };
  });

  // Create a new project with default Act 1 -> Sequence 1 -> Scene 1
  app.post('/api/projects', async (req, reply) => {
    const user = requireAuth(req, reply);
    if (!user) return;

    const parsed = createProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: parsed.error.flatten() });
    }

    const db = getDb();
    const projectId = crypto.randomUUID();
    const actId = crypto.randomUUID();
    const seqId = crypto.randomUUID();
    const sceneId = crypto.randomUUID();

    db.exec('BEGIN');
    try {
      db.prepare(
        'INSERT INTO projects (id, name, description, aspect_ratio, owner_id) VALUES (?, ?, ?, ?, ?)'
      ).run(projectId, parsed.data.name, parsed.data.description ?? '', parsed.data.aspectRatio, user.id);

      db.prepare('INSERT INTO project_members (project_id, user_id, role) VALUES (?, ?, ?)').run(
        projectId,
        user.id,
        'director'
      );
      db.prepare('INSERT INTO acts (id, project_id, title, sort_order) VALUES (?, ?, ?, 0)').run(
        actId,
        projectId,
        'Act 1'
      );
      db.prepare('INSERT INTO sequences (id, act_id, title, sort_order) VALUES (?, ?, ?, 0)').run(
        seqId,
        actId,
        'Sequence 1'
      );
      db.prepare('INSERT INTO scenes (id, sequence_id, title, sort_order) VALUES (?, ?, ?, 0)').run(
        sceneId,
        seqId,
        'Scene 1'
      );

      logAudit(db, user.id, 'PROJECT_CREATE', 'project', projectId, parsed.data.name);
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    return reply.code(201).send({
      project: {
        id: projectId,
        name: parsed.data.name,
        description: parsed.data.description ?? '',
        aspect_ratio: parsed.data.aspectRatio,
        owner_id: user.id,
      },
      defaultSceneId: sceneId,
    });
  });

  // Get full Act -> Sequence -> Scene hierarchy for a project
  app.get('/api/projects/:projectId/hierarchy', async (req, reply) => {
    const user = requireAuth(req, reply);
    if (!user) return;

    const { projectId } = req.params as { projectId: string };
    const db = getDb();

    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
    if (!project) return reply.code(404).send({ error: 'Project not found' });

    const acts = db
      .prepare('SELECT * FROM acts WHERE project_id = ? ORDER BY sort_order ASC')
      .all(projectId) as Array<{ id: string; project_id: string; title: string; sort_order: number }>;

    const sequences = db
      .prepare(
        `SELECT s.* FROM sequences s
         JOIN acts a ON a.id = s.act_id
         WHERE a.project_id = ?
         ORDER BY s.sort_order ASC`
      )
      .all(projectId) as Array<{ id: string; act_id: string; title: string; sort_order: number }>;

    const scenes = db
      .prepare(
        `SELECT sc.* FROM scenes sc
         JOIN sequences s ON s.id = sc.sequence_id
         JOIN acts a ON a.id = s.act_id
         WHERE a.project_id = ?
         ORDER BY sc.sort_order ASC`
      )
      .all(projectId) as Array<{ id: string; sequence_id: string; title: string; sort_order: number }>;

    return { project, acts, sequences, scenes };
  });

  // Add a new Act, Sequence, or Scene to a project
  app.post('/api/projects/:projectId/groups', async (req, reply) => {
    const user = requireAuth(req, reply);
    if (!user) return;

    const { projectId } = req.params as { projectId: string };
    const parsed = createGroupSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });

    const db = getDb();
    const id = crypto.randomUUID();
    const { type, parentId, title } = parsed.data;

    if (type === 'act') {
      const project = db.prepare('SELECT id FROM projects WHERE id = ?').get(projectId);
      if (!project) return reply.code(404).send({ error: 'Project not found' });
      const cnt = (
        db.prepare('SELECT COUNT(*) as c FROM acts WHERE project_id = ?').get(projectId) as { c: number }
      ).c;
      db.prepare('INSERT INTO acts (id, project_id, title, sort_order) VALUES (?, ?, ?, ?)').run(
        id,
        projectId,
        title,
        cnt
      );
    } else if (type === 'sequence') {
      if (!parentId) return reply.code(400).send({ error: 'parentId (actId) required' });
      const act = db
        .prepare('SELECT id FROM acts WHERE id = ? AND project_id = ?')
        .get(parentId, projectId);
      if (!act) return reply.code(404).send({ error: 'Parent act not found in project' });
      const cnt = (
        db.prepare('SELECT COUNT(*) as c FROM sequences WHERE act_id = ?').get(parentId) as { c: number }
      ).c;
      db.prepare('INSERT INTO sequences (id, act_id, title, sort_order) VALUES (?, ?, ?, ?)').run(
        id,
        parentId,
        title,
        cnt
      );
    } else {
      if (!parentId) return reply.code(400).send({ error: 'parentId (sequenceId) required' });
      const seq = db
        .prepare(
          `SELECT s.id FROM sequences s
           JOIN acts a ON a.id = s.act_id
           WHERE s.id = ? AND a.project_id = ?`
        )
        .get(parentId, projectId);
      if (!seq) return reply.code(404).send({ error: 'Parent sequence not found in project' });
      const cnt = (
        db.prepare('SELECT COUNT(*) as c FROM scenes WHERE sequence_id = ?').get(parentId) as { c: number }
      ).c;
      db.prepare('INSERT INTO scenes (id, sequence_id, title, sort_order) VALUES (?, ?, ?, ?)').run(
        id,
        parentId,
        title,
        cnt
      );
    }

    return reply.code(201).send({ id, type, parentId, title });
  });
}
