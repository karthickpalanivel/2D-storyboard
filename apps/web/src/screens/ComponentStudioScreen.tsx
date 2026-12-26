import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Circle,
  Eraser,
  Minus,
  Plus,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import { api } from '../api';
import { Topbar, type AppScreen, type AppTheme } from '../components/Topbar';
import type { SvgComponent, User } from '../types';
import { buildSvgFromShapes, filterComponents, type DrawnShape } from '../utils/storyboard';

interface Props {
  user: User;
  components: SvgComponent[];
  hasActiveProject: boolean;
  theme: AppTheme;
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreen) => void;
  onBack: () => void;
  onComponentCreated: (comp: SvgComponent) => void;
  onComponentDeleted: (id: string) => void;
  onLogout: () => void;
}

const STICKMAN_PRESET: DrawnShape[] = [
  { id: 'head', kind: 'circle', x1: 60, y1: 28, x2: 74, y2: 42, stroke: '#1d1b18', fill: 'none', strokeWidth: 4 },
  { id: 'torso', kind: 'line', x1: 60, y1: 42, x2: 60, y2: 96, stroke: '#1d1b18', fill: 'none', strokeWidth: 4 },
  { id: 'armL', kind: 'line', x1: 60, y1: 56, x2: 32, y2: 82, stroke: '#1d1b18', fill: 'none', strokeWidth: 4 },
  { id: 'armR', kind: 'line', x1: 60, y1: 56, x2: 88, y2: 82, stroke: '#1d1b18', fill: 'none', strokeWidth: 4 },
  { id: 'legL', kind: 'line', x1: 60, y1: 96, x2: 40, y2: 142, stroke: '#1d1b18', fill: 'none', strokeWidth: 4 },
  { id: 'legR', kind: 'line', x1: 60, y1: 96, x2: 80, y2: 142, stroke: '#1d1b18', fill: 'none', strokeWidth: 4 },
];

const CATEGORIES = ['All', 'Expressions', 'Characters', 'Vehicles', 'Buildings', 'Props', 'Camera/FX', 'Environments'] as const;

export function ComponentStudioScreen({
  user,
  components,
  hasActiveProject,
  theme,
  onToggleTheme,
  onNavigate,
  onBack,
  onComponentCreated,
  onComponentDeleted,
  onLogout,
}: Props) {
  const [tab, setTab] = useState<'draw' | 'import'>('draw');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SvgComponent['category']>('Characters');
  const [strokeColor, setStrokeColor] = useState('#1d1b18');
  const [tool, setTool] = useState<'line' | 'circle' | 'rect'>('line');
  const [shapes, setShapes] = useState<DrawnShape[]>(STICKMAN_PRESET);
  const [draftShape, setDraftShape] = useState<DrawnShape | null>(null);
  const [rawSvg, setRawSvg] = useState('');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ kind: 'ok' | 'warn'; text: string } | null>(null);
  const [libraryFilter, setLibraryFilter] = useState<string>('All');
  const [librarySearch, setLibrarySearch] = useState('');

  const handleSave = async () => {
    if (!name.trim()) {
      setStatus({ kind: 'warn', text: 'Please enter a component name.' });
      return;
    }
    const svgContent = tab === 'draw' ? buildSvgFromShapes(shapes) : rawSvg;
    if (!svgContent.trim()) {
      setStatus({ kind: 'warn', text: 'Draw a shape or provide valid <svg> markup first.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const res = await api.createComponent(
        name.trim(),
        category,
        svgContent,
        tab === 'draw' ? '0 0 120 160' : undefined
      );
      onComponentCreated(res.component);
      setName('');
      setStatus({ kind: 'ok', text: `Saved "${res.component.name}" to local SQLite library.` });
    } catch (err) {
      setStatus({ kind: 'warn', text: err instanceof Error ? err.message : 'Failed to save component.' });
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!name) setName(file.name.replace(/\.svg$/i, ''));
    const reader = new FileReader();
    reader.onload = () => setRawSvg(String(reader.result ?? ''));
    reader.readAsText(file);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 120;
    const y = ((e.clientY - rect.top) / rect.height) * 160;
    setDraftShape({
      id: crypto.randomUUID(),
      kind: tool,
      x1: x,
      y1: y,
      x2: x,
      y2: y,
      stroke: strokeColor,
      fill: 'none',
      strokeWidth: 4,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draftShape) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 120;
    const y = ((e.clientY - rect.top) / rect.height) * 160;
    setDraftShape({ ...draftShape, x2: x, y2: y });
  };

  const handlePointerUp = () => {
    if (!draftShape) return;
    setShapes((prev) => [...prev, draftShape]);
    setDraftShape(null);
  };

  const visibleComponents = filterComponents(components, librarySearch, libraryFilter);

  return (
    <div className="dashboard-shell">
      <Topbar
        user={user}
        activeScreen="studio"
        hasActiveProject={hasActiveProject}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onNavigate={onNavigate}
        onLogout={onLogout}
      />

      <main className="studio-body">
        <section className="sheet" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div>
              <div className="eyebrow">Asset Builder</div>
              <h1 style={{ margin: '2px 0 0', fontSize: 20, fontWeight: 800, letterSpacing: '-0.02em' }}>
                SVG Component Studio
              </h1>
            </div>
            <button type="button" className="btn-ghost" onClick={onBack}>
              <ArrowLeft size={14} /> Back
            </button>
          </div>

          <div className="segmented">
            <button
              type="button"
              className={`segmented__btn ${tab === 'draw' ? 'segmented__btn--active' : ''}`}
              onClick={() => setTab('draw')}
            >
              Draw / Stickman
            </button>
            <button
              type="button"
              className={`segmented__btn ${tab === 'import' ? 'segmented__btn--active' : ''}`}
              onClick={() => setTab('import')}
            >
              Import .SVG
            </button>
          </div>

          <div className="studio-name-row">
            <label className="field">
              <span className="field__label">Component Name</span>
              <input
                className="input"
                placeholder="e.g. Hero Pose"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="field">
              <span className="field__label">Category</span>
              <select
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value as SvgComponent['category'])}
              >
                <option value="Characters">Characters</option>
                <option value="Expressions">Expressions</option>
                <option value="Vehicles">Vehicles</option>
                <option value="Buildings">Buildings</option>
                <option value="Props">Props</option>
                <option value="Camera/FX">Camera/FX</option>
                <option value="Environments">Environments</option>
              </select>
            </label>
          </div>

          {tab === 'draw' ? (
            <>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn-ghost ${tool === 'line' ? 'btn-ghost--active' : ''}`}
                  onClick={() => setTool('line')}
                >
                  <Minus size={13} /> Line
                </button>
                <button
                  type="button"
                  className={`btn-ghost ${tool === 'circle' ? 'btn-ghost--active' : ''}`}
                  onClick={() => setTool('circle')}
                >
                  <Circle size={13} /> Circle
                </button>
                <button
                  type="button"
                  className={`btn-ghost ${tool === 'rect' ? 'btn-ghost--active' : ''}`}
                  onClick={() => setTool('rect')}
                >
                  <Square size={13} /> Rect
                </button>
                <input
                  type="color"
                  value={strokeColor}
                  onChange={(e) => setStrokeColor(e.target.value)}
                  title="Stroke color"
                  style={{ width: 32, height: 30, padding: 2, borderRadius: 6, border: '1px solid var(--line-strong)', background: 'var(--ghost-bg)', cursor: 'pointer' }}
                />
                <button type="button" className="btn-ghost" onClick={() => setShapes(STICKMAN_PRESET)}>
                  Stickman
                </button>
                <button type="button" className="btn-ghost" onClick={() => setShapes([])}>
                  <Eraser size={13} /> Clear
                </button>
              </div>

              <div
                style={{
                  border: '1.5px solid var(--ink)',
                  borderRadius: 10,
                  overflow: 'hidden',
                  background: '#ffffff',
                  boxShadow: '2px 3px 0 rgba(29, 27, 24, 0.16)',
                }}
              >
                <svg
                  viewBox="0 0 120 160"
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  style={{
                    width: '100%',
                    height: 310,
                    display: 'block',
                    cursor: 'crosshair',
                    touchAction: 'none',
                  }}
                >
                  <defs>
                    <pattern id="studio-dots" width="12" height="12" patternUnits="userSpaceOnUse">
                      <circle cx="1" cy="1" r="0.8" fill="rgba(29,27,24,0.14)" />
                    </pattern>
                  </defs>
                  <rect width="120" height="160" fill="url(#studio-dots)" />
                  {[...shapes, ...(draftShape ? [draftShape] : [])].map((s) => {
                    if (s.kind === 'line') {
                      return (
                        <line
                          key={s.id}
                          x1={s.x1}
                          y1={s.y1}
                          x2={s.x2}
                          y2={s.y2}
                          stroke={s.stroke}
                          strokeWidth={s.strokeWidth}
                          strokeLinecap="round"
                        />
                      );
                    }
                    if (s.kind === 'circle') {
                      const r = Math.max(4, Math.hypot(s.x2 - s.x1, s.y2 - s.y1));
                      return (
                        <circle
                          key={s.id}
                          cx={s.x1}
                          cy={s.y1}
                          r={r}
                          fill="none"
                          stroke={s.stroke}
                          strokeWidth={s.strokeWidth}
                        />
                      );
                    }
                    return (
                      <rect
                        key={s.id}
                        x={Math.min(s.x1, s.x2)}
                        y={Math.min(s.y1, s.y2)}
                        width={Math.max(6, Math.abs(s.x2 - s.x1))}
                        height={Math.max(6, Math.abs(s.y2 - s.y1))}
                        fill="none"
                        stroke={s.stroke}
                        strokeWidth={s.strokeWidth}
                      />
                    );
                  })}
                </svg>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label className="btn-ghost" style={{ justifyContent: 'center', borderStyle: 'dashed', padding: '12px 14px' }}>
                <Upload size={14} /> Choose .svg File
                <input type="file" accept=".svg,image/svg+xml" onChange={handleFileUpload} style={{ display: 'none' }} />
              </label>
              <textarea
                className="textarea"
                rows={10}
                placeholder="Or paste raw <svg>…</svg> markup here"
                value={rawSvg}
                onChange={(e) => setRawSvg(e.target.value)}
                style={{ fontSize: 11.5 }}
              />
            </div>
          )}

          {status && (
            <div className={`callout ${status.kind === 'warn' ? 'callout--warn' : ''}`} role="status">
              <div className="callout__icon">{status.kind === 'warn' ? '!' : <Check size={13} />}</div>
              <div>
                <div className="callout__title">{status.kind === 'warn' ? 'Heads up' : 'Saved'}</div>
                <div>{status.text}</div>
              </div>
            </div>
          )}

          <button type="button" className="btn-pop" onClick={handleSave} disabled={saving} style={{ width: '100%', padding: '10px 14px' }}>
            <Plus size={15} /> {saving ? 'Saving…' : 'Save to Shared Library'}
          </button>
        </section>

        <section className="sheet" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div className="eyebrow">Cheatsheet · Shared DB</div>
              <h2 style={{ margin: '2px 0 0', fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em' }}>
                SVG Component Library
              </h2>
            </div>
            <span className="pill pill--violet">{components.length} entities</span>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`btn-ghost ${libraryFilter === cat ? 'btn-ghost--active' : ''}`}
                  onClick={() => setLibraryFilter(cat)}
                  style={{ padding: '4px 10px', fontSize: 11 }}
                >
                  {cat}
                </button>
              ))}
            </div>
            <input
              className="input input--sm"
              placeholder="Filter library…"
              value={librarySearch}
              onChange={(e) => setLibrarySearch(e.target.value)}
              style={{ maxWidth: 180 }}
            />
          </div>

          <div className="studio-library-grid">
            {visibleComponents.map((comp) => (
              <div key={comp.id} className="card studio-comp-card">
                <div
                  className="studio-comp-card__preview"
                  dangerouslySetInnerHTML={{ __html: comp.svg_content }}
                />
                <div style={{ fontSize: 11.5, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {comp.name}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10.5, color: 'var(--muted)' }}>
                  <span className="pill" style={{ padding: '1px 6px', fontSize: 9.5 }}>{comp.category}</span>
                  {comp.is_builtin ? (
                    <span title="Built-in starter" style={{ color: 'var(--good)', display: 'inline-flex', alignItems: 'center' }}>
                      <Check size={13} />
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="btn-icon"
                      style={{ width: 24, height: 24, color: 'var(--bad-text)' }}
                      onClick={async () => {
                        await api.deleteComponent(comp.id);
                        onComponentDeleted(comp.id);
                      }}
                      title="Delete custom component"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
