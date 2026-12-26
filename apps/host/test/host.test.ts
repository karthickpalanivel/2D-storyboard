import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import type { FastifyInstance } from 'fastify';
import * as Y from 'yjs';
import { buildApp } from '../src/app.js';
import { isPrivateLanIp } from '../src/config/env.js';
import { flushAllRooms } from '../src/modules/collaboration/yjs.ws.js';
import { closeDb, getDb } from '../src/modules/database/db.js';
import { BUILDING_COMPONENTS } from '../src/modules/components/buildings.js';
import { FACE_EXPRESSION_COMPONENTS } from '../src/modules/components/face-expressions.js';
import { STARTER_COMPONENTS } from '../src/modules/components/starter-svgs.js';
import { VEHICLE_COMPONENTS } from '../src/modules/components/vehicles.js';

const require = createRequire(import.meta.url);
const WsClient = require('ws') as new (
  url: string,
  options?: { headers?: Record<string, string> }
) => {
  on(event: string, listener: (...args: any[]) => void): void;
  send(data: string): void;
  terminate(): void;
  close(): void;
};

describe('Filmlet Studio Host — Integration & Unit Tests', () => {
  let tmpDir: string;
  let app: FastifyInstance;
  let directorCookie: string;
  let editorCookie: string;
  let createdProjectId: string;
  let defaultActId: string;
  let defaultSeqId: string;
  let defaultSceneId: string;
  let customComponentId: string;

  const extractSessionCookie = (setCookieHeader: string | string[] | undefined): string => {
    const raw = Array.isArray(setCookieHeader) ? setCookieHeader[0] : setCookieHeader;
    assert.ok(raw, 'Expected Set-Cookie header');
    return raw.split(';')[0];
  };

  before(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'filmlet-test-'));
    process.env.DB_PATH = path.join(tmpDir, 'test-storyboard.db');
    closeDb();
    app = await buildApp({ logger: false });
    await app.listen({ port: 0, host: '127.0.0.1' });
  });

  after(async () => {
    flushAllRooms();
    app.server.closeAllConnections?.();
    await app.close();
    closeDb();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  describe('LAN Network Guard & Health', () => {
    it('allows localhost and RFC-1918 private LAN IPs and blocks public IPs', () => {
      assert.equal(isPrivateLanIp('127.0.0.1'), true);
      assert.equal(isPrivateLanIp('::1'), true);
      assert.equal(isPrivateLanIp('::ffff:192.168.1.42'), true);
      assert.equal(isPrivateLanIp('10.0.0.5'), true);
      assert.equal(isPrivateLanIp('172.16.0.1'), true);
      assert.equal(isPrivateLanIp('172.31.255.254'), true);
      assert.equal(isPrivateLanIp('172.15.0.1'), false);
      assert.equal(isPrivateLanIp('172.32.0.1'), false);
      assert.equal(isPrivateLanIp('8.8.8.8'), false);
      assert.equal(isPrivateLanIp(undefined), false);
    });

    it('returns ok status and LAN addresses on GET /api/health', async () => {
      const res = await app.inject({ method: 'GET', url: '/api/health' });
      assert.equal(res.statusCode, 200);
      const body = res.json() as { status: string; lanAddresses: string[] };
      assert.equal(body.status, 'ok');
      assert.ok(Array.isArray(body.lanAddresses));
    });

    it('blocks non-LAN remote addresses with 403', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/health',
        remoteAddress: '203.0.113.99',
      });
      assert.equal(res.statusCode, 403);
    });
  });

  describe('Authentication & Sessions', () => {
    it('rejects unauthenticated access to protected routes', async () => {
      const me = await app.inject({ method: 'GET', url: '/api/auth/me' });
      assert.equal(me.statusCode, 401);

      const projects = await app.inject({ method: 'GET', url: '/api/projects' });
      assert.equal(projects.statusCode, 401);

      const components = await app.inject({ method: 'GET', url: '/api/components' });
      assert.equal(components.statusCode, 401);
    });

    it('registers the first user as director and hashes password', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/auth/register',
        payload: {
          username: 'karthick',
          displayName: 'Karthick Director',
          password: 'secret-password',
          cursorColor: '#2f86ce',
        },
      });
      assert.equal(res.statusCode, 201);
      const body = res.json() as { user: { role: string; username: string; cursorColor: string } };
      assert.equal(body.user.role, 'director');
      assert.equal(body.user.username, 'karthick');
      assert.equal(body.user.cursorColor, '#2f86ce');
      directorCookie = extractSessionCookie(res.headers['set-cookie']);

      const row = getDb()
        .prepare('SELECT password_hash FROM users WHERE username = ?')
        .get('karthick') as { password_hash: string };
      assert.ok(row.password_hash.includes(':'));
      assert.notEqual(row.password_hash, 'secret-password');
    });

    it('registers the second user as editor and rejects duplicate username', async () => {
      const dup = await app.inject({
        method: 'POST',
        url: '/api/auth/register',
        payload: { username: 'karthick', password: 'another-password' },
      });
      assert.equal(dup.statusCode, 409);

      const res = await app.inject({
        method: 'POST',
        url: '/api/auth/register',
        payload: { username: 'maya', displayName: 'Maya Artist', password: 'maya-password' },
      });
      assert.equal(res.statusCode, 201);
      const body = res.json() as { user: { role: string } };
      assert.equal(body.user.role, 'editor');
      editorCookie = extractSessionCookie(res.headers['set-cookie']);
    });

    it('validates registration payload with 400 for short password or invalid color', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/auth/register',
        payload: { username: 'a', password: '12', cursorColor: 'not-a-hex' },
      });
      assert.equal(res.statusCode, 400);
    });

    it('rejects wrong password on login and accepts valid credentials', async () => {
      const bad = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { username: 'karthick', password: 'wrong' },
      });
      assert.equal(bad.statusCode, 401);

      const good = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { username: 'karthick', password: 'secret-password' },
      });
      assert.equal(good.statusCode, 200);
      assert.ok(extractSessionCookie(good.headers['set-cookie']));
    });

    it('revokes session on logout', async () => {
      const login = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { username: 'maya', password: 'maya-password' },
      });
      const tempCookie = extractSessionCookie(login.headers['set-cookie']);

      const meBefore = await app.inject({
        method: 'GET',
        url: '/api/auth/me',
        headers: { cookie: tempCookie },
      });
      assert.equal(meBefore.statusCode, 200);

      const logout = await app.inject({
        method: 'POST',
        url: '/api/auth/logout',
        headers: { cookie: tempCookie },
      });
      assert.equal(logout.statusCode, 200);

      const meAfter = await app.inject({
        method: 'GET',
        url: '/api/auth/me',
        headers: { cookie: tempCookie },
      });
      assert.equal(meAfter.statusCode, 401);
    });
  });

  describe('Projects & Act/Sequence/Scene Hierarchy', () => {
    it('creates a project with default Act 1 -> Sequence 1 -> Scene 1', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/projects',
        headers: { cookie: directorCookie },
        payload: { name: 'Neon Chase', description: 'Rooftop pursuit at dusk', aspectRatio: '2.39:1' },
      });
      assert.equal(res.statusCode, 201);
      const body = res.json() as { project: { id: string; aspect_ratio: string }; defaultSceneId: string };
      assert.equal(body.project.aspect_ratio, '2.39:1');
      createdProjectId = body.project.id;
      defaultSceneId = body.defaultSceneId;

      const list = await app.inject({
        method: 'GET',
        url: '/api/projects',
        headers: { cookie: editorCookie },
      });
      assert.equal(list.statusCode, 200);
      const listBody = list.json() as { projects: Array<{ id: string; owner_name: string }> };
      assert.equal(listBody.projects.length, 1);
      assert.equal(listBody.projects[0].owner_name, 'Karthick Director');
    });

    it('returns full hierarchy and 404 for unknown project', async () => {
      const missing = await app.inject({
        method: 'GET',
        url: '/api/projects/00000000-0000-0000-0000-000000000000/hierarchy',
        headers: { cookie: directorCookie },
      });
      assert.equal(missing.statusCode, 404);

      const res = await app.inject({
        method: 'GET',
        url: `/api/projects/${createdProjectId}/hierarchy`,
        headers: { cookie: directorCookie },
      });
      assert.equal(res.statusCode, 200);
      const body = res.json() as {
        acts: Array<{ id: string; title: string }>;
        sequences: Array<{ id: string; title: string }>;
        scenes: Array<{ id: string; title: string }>;
      };
      assert.equal(body.acts.length, 1);
      assert.equal(body.sequences.length, 1);
      assert.equal(body.scenes.length, 1);
      assert.equal(body.scenes[0].id, defaultSceneId);
      defaultActId = body.acts[0].id;
      defaultSeqId = body.sequences[0].id;
    });

    it('adds Acts, Sequences, and Scenes and rejects missing or nonexistent parents', async () => {
      const badSeq = await app.inject({
        method: 'POST',
        url: `/api/projects/${createdProjectId}/groups`,
        headers: { cookie: directorCookie },
        payload: { type: 'sequence', title: 'Orphan Seq' },
      });
      assert.equal(badSeq.statusCode, 400);

      const missingParent = await app.inject({
        method: 'POST',
        url: `/api/projects/${createdProjectId}/groups`,
        headers: { cookie: directorCookie },
        payload: {
          type: 'sequence',
          parentId: '00000000-0000-0000-0000-000000000000',
          title: 'Ghost Parent Seq',
        },
      });
      assert.equal(missingParent.statusCode, 404);

      const missingProject = await app.inject({
        method: 'POST',
        url: '/api/projects/00000000-0000-0000-0000-000000000000/groups',
        headers: { cookie: directorCookie },
        payload: { type: 'act', title: 'Act X' },
      });
      assert.equal(missingProject.statusCode, 404);

      const newAct = await app.inject({
        method: 'POST',
        url: `/api/projects/${createdProjectId}/groups`,
        headers: { cookie: directorCookie },
        payload: { type: 'act', title: 'Act 2' },
      });
      assert.equal(newAct.statusCode, 201);

      const newSeq = await app.inject({
        method: 'POST',
        url: `/api/projects/${createdProjectId}/groups`,
        headers: { cookie: directorCookie },
        payload: { type: 'sequence', parentId: defaultActId, title: 'Sequence 2' },
      });
      assert.equal(newSeq.statusCode, 201);

      const newScene = await app.inject({
        method: 'POST',
        url: `/api/projects/${createdProjectId}/groups`,
        headers: { cookie: directorCookie },
        payload: { type: 'scene', parentId: defaultSeqId, title: 'INT. ROOFTOP - NIGHT' },
      });
      assert.equal(newScene.statusCode, 201);

      const hierarchy = await app.inject({
        method: 'GET',
        url: `/api/projects/${createdProjectId}/hierarchy`,
        headers: { cookie: directorCookie },
      });
      const body = hierarchy.json() as { acts: unknown[]; sequences: unknown[]; scenes: unknown[] };
      assert.equal(body.acts.length, 2);
      assert.equal(body.sequences.length, 2);
      assert.equal(body.scenes.length, 2);
    });
  });

  describe('SVG Component Library & Sanitization', () => {
    it('seeds all built-in starter and face expression SVG components automatically', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/components',
        headers: { cookie: directorCookie },
      });
      assert.equal(res.statusCode, 200);
      const body = res.json() as { components: Array<{ id: string; category: string; svg_content: string; is_builtin: number }> };
      assert.equal(body.components.length, STARTER_COMPONENTS.length);
      assert.ok(body.components.every((c) => c.is_builtin === 1));

      const faces = body.components.filter((c) => c.category === 'Expressions');
      const vehicles = body.components.filter((c) => c.category === 'Vehicles');
      const buildings = body.components.filter((c) => c.category === 'Buildings');
      assert.equal(faces.length, FACE_EXPRESSION_COMPONENTS.length);
      assert.equal(vehicles.length, VEHICLE_COMPONENTS.length);
      assert.equal(buildings.length, BUILDING_COMPONENTS.length);
      assert.ok(faces.length >= 40, `Expected at least 40 face expressions, got ${faces.length}`);
      assert.ok(vehicles.length >= 30, `Expected at least 30 vehicles, got ${vehicles.length}`);
      assert.ok(buildings.length >= 25, `Expected at least 25 buildings, got ${buildings.length}`);

      const seenIds = new Set<string>();
      for (const comp of body.components) {
        assert.ok(!seenIds.has(comp.id), `Duplicate component id: ${comp.id}`);
        seenIds.add(comp.id);
        assert.ok(comp.svg_content.startsWith('<svg') && comp.svg_content.endsWith('</svg>'), `Invalid SVG: ${comp.id}`);
        assert.ok(!/<script/i.test(comp.svg_content), `Unsafe script tag in: ${comp.id}`);
        assert.ok(!/\son[a-z]+=/i.test(comp.svg_content), `Unsafe handler in: ${comp.id}`);
      }
    });

    it('rejects non-SVG markup with 400', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/components',
        headers: { cookie: directorCookie },
        payload: { name: 'Bad', category: 'Props', svgContent: '<div>Not an SVG</div>' },
      });
      assert.equal(res.statusCode, 400);
    });

    it('strips script tags, foreignObject, inline handlers, and javascript: URIs', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/components',
        headers: { cookie: directorCookie },
        payload: {
          name: 'Hero Shield',
          category: 'Props',
          svgContent:
            '<svg onclick="alert(1)"><script>evil()</script><foreignObject><b>x</b></foreignObject><a href="javascript:alert(2)"><circle cx="40" cy="40" r="20"/></a></svg>',
        },
      });
      assert.equal(res.statusCode, 201);
      const body = res.json() as { component: { id: string; svg_content: string; view_box: string } };
      customComponentId = body.component.id;
      assert.ok(!body.component.svg_content.toLowerCase().includes('<script'));
      assert.ok(!body.component.svg_content.toLowerCase().includes('foreignobject'));
      assert.ok(!body.component.svg_content.toLowerCase().includes('onclick'));
      assert.ok(!body.component.svg_content.toLowerCase().includes('javascript:'));
      assert.ok(body.component.svg_content.includes('<circle'));
      assert.equal(body.component.view_box, '0 0 120 120');
    });

    it('forbids deleting built-in components and deletes custom components', async () => {
      const builtinDel = await app.inject({
        method: 'DELETE',
        url: '/api/components/builtin-stickman-idle',
        headers: { cookie: directorCookie },
      });
      assert.equal(builtinDel.statusCode, 403);

      const missingDel = await app.inject({
        method: 'DELETE',
        url: '/api/components/does-not-exist',
        headers: { cookie: directorCookie },
      });
      assert.equal(missingDel.statusCode, 404);

      const okDel = await app.inject({
        method: 'DELETE',
        url: `/api/components/${customComponentId}`,
        headers: { cookie: directorCookie },
      });
      assert.equal(okDel.statusCode, 200);
    });
  });

  describe('Real-Time Yjs WebSocket Collaboration & Persistence', () => {
    const getBaseWsUrl = (): string => {
      const addr = app.server.address();
      assert.ok(addr && typeof addr === 'object', 'Expected TCP server address');
      return `ws://127.0.0.1:${addr.port}`;
    };

    const waitOpen = (ws: InstanceType<typeof WsClient>) =>
      new Promise<void>((resolve, reject) => {
        ws.on('open', () => resolve());
        ws.on('error', (err: Error) => reject(err));
      });

    it('syncs a Yjs frame update across two authenticated sockets and persists snapshot', async () => {
      const baseWs = getBaseWsUrl();
      const wsA = new WsClient(`${baseWs}/ws/scene/${defaultSceneId}`, {
        headers: { cookie: directorCookie },
      });
      const wsB = new WsClient(`${baseWs}/ws/scene/${defaultSceneId}`, {
        headers: { cookie: editorCookie },
      });

      const docA = new Y.Doc();
      const docB = new Y.Doc();

      const waitForFrame = new Promise<{ shotNumber: string; notes: string }>((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Timed out waiting for Yjs update')), 3000);
        wsB.on('message', (raw: Buffer | string) => {
          const msg = JSON.parse(raw.toString()) as { type: string; update?: number[] };
          if ((msg.type === 'yjs:update' || msg.type === 'yjs:sync') && msg.update) {
            Y.applyUpdate(docB, new Uint8Array(msg.update));
            const frame = docB.getMap<{ shotNumber: string; notes: string }>('frames').get('frame-1');
            if (frame) {
              clearTimeout(timeout);
              resolve(frame);
            }
          }
        });
      });

      await Promise.all([waitOpen(wsA), waitOpen(wsB)]);

      const updateReceived = new Promise<Uint8Array>((resolve) => {
        docA.on('update', (u: Uint8Array) => resolve(u));
      });

      docA.getMap('frames').set('frame-1', {
        id: 'frame-1',
        shotNumber: '1',
        shotSize: 'WS',
        cameraMove: 'Dolly In',
        durationSec: 4,
        notes: 'Hero leaps across neon alley',
        x: 40,
        y: 40,
        width: 480,
        height: 200,
      });

      const delta = await updateReceived;
      wsA.send(JSON.stringify({ type: 'yjs:update', update: Array.from(delta) }));

      const syncedFrame = await waitForFrame;
      assert.equal(syncedFrame.shotNumber, '1');
      assert.equal(syncedFrame.notes, 'Hero leaps across neon alley');

      // Flush to SQLite and verify snapshot persistence
      flushAllRooms();
      const snap = getDb()
        .prepare('SELECT yjs_state FROM document_snapshots WHERE scene_id = ?')
        .get(defaultSceneId) as { yjs_state: Uint8Array } | undefined;
      assert.ok(snap?.yjs_state, 'Expected persisted Yjs snapshot in SQLite');

      const docC = new Y.Doc();
      Y.applyUpdate(docC, new Uint8Array(snap.yjs_state));
      const persisted = docC.getMap<{ notes: string }>('frames').get('frame-1');
      assert.equal(persisted?.notes, 'Hero leaps across neon alley');

      wsA.terminate();
      wsB.terminate();
      docA.destroy();
      docB.destroy();
      docC.destroy();
    });

    it('closes unauthenticated WebSocket connections with 4001', async () => {
      const ws = new WsClient(`${getBaseWsUrl()}/ws/scene/${defaultSceneId}`);
      const closeCode = await new Promise<number>((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Timed out waiting for close')), 3000);
        ws.on('close', (code: number) => {
          clearTimeout(timeout);
          resolve(code);
        });
        ws.on('error', (err: Error) => {
          clearTimeout(timeout);
          reject(err);
        });
      });
      assert.equal(closeCode, 4001);
    });
  });
});
