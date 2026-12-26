import crypto from 'node:crypto';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.routes.js';
import { broadcastGlobalEvent } from '../collaboration/yjs.ws.js';
import { getDb, logAudit } from '../database/db.js';
const createComponentSchema = z.object({
    name: z.string().trim().min(1).max(80),
    category: z.enum(['Characters', 'Expressions', 'Vehicles', 'Buildings', 'Props', 'Camera/FX', 'Environments']).default('Props'),
    svgContent: z.string().min(10).max(200_000),
    viewBox: z.string().trim().optional(),
});
/**
 * Strips script tags, foreignObject, and inline event handlers (on*=) from SVG markup.
 */
function sanitizeSvg(raw) {
    const trimmed = raw.trim();
    if (!trimmed.toLowerCase().includes('<svg'))
        return null;
    let clean = trimmed
        .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
        .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
        .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        .replace(/javascript:/gi, '');
    const vbMatch = /viewBox\s*=\s*["']([^"']+)["']/i.exec(clean);
    const viewBox = vbMatch ? vbMatch[1] : '0 0 120 120';
    if (!vbMatch) {
        clean = clean.replace(/<svg/i, `<svg viewBox="${viewBox}"`);
    }
    return { svg: clean, viewBox };
}
export async function componentsRoutes(app) {
    app.get('/api/components', async (req, reply) => {
        const user = requireAuth(req, reply);
        if (!user)
            return;
        const db = getDb();
        const components = db
            .prepare('SELECT id, name, category, svg_content, view_box, is_builtin, created_by, created_at FROM components ORDER BY is_builtin DESC, created_at DESC')
            .all();
        return { components };
    });
    app.post('/api/components', async (req, reply) => {
        const user = requireAuth(req, reply);
        if (!user)
            return;
        const parsed = createComponentSchema.safeParse(req.body);
        if (!parsed.success) {
            return reply.code(400).send({ error: parsed.error.flatten() });
        }
        const sanitized = sanitizeSvg(parsed.data.svgContent);
        if (!sanitized) {
            return reply.code(400).send({ error: 'Invalid SVG markup' });
        }
        const id = crypto.randomUUID();
        const viewBox = parsed.data.viewBox || sanitized.viewBox;
        const db = getDb();
        db.prepare('INSERT INTO components (id, name, category, svg_content, view_box, created_by, is_builtin) VALUES (?, ?, ?, ?, ?, ?, 0)').run(id, parsed.data.name, parsed.data.category, sanitized.svg, viewBox, user.id);
        logAudit(db, user.id, 'COMPONENT_CREATE', 'component', id, parsed.data.name);
        const created = {
            id,
            name: parsed.data.name,
            category: parsed.data.category,
            svg_content: sanitized.svg,
            view_box: viewBox,
            is_builtin: 0,
            created_by: user.id,
        };
        // Notify all connected LAN clients so the Main Screen drawer updates immediately
        broadcastGlobalEvent({ type: 'component:added', component: created });
        return reply.code(201).send({ component: created });
    });
    app.delete('/api/components/:id', async (req, reply) => {
        const user = requireAuth(req, reply);
        if (!user)
            return;
        const { id } = req.params;
        const db = getDb();
        const existing = db.prepare('SELECT is_builtin FROM components WHERE id = ?').get(id);
        if (!existing)
            return reply.code(404).send({ error: 'Component not found' });
        if (existing.is_builtin)
            return reply.code(403).send({ error: 'Built-in components cannot be deleted' });
        db.prepare('DELETE FROM components WHERE id = ?').run(id);
        broadcastGlobalEvent({ type: 'component:deleted', id });
        return { ok: true };
    });
}
