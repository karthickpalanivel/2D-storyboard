import { useState } from 'react';
import { ArrowLeft, Check, Circle, Minus, Plus, Square, Trash2, Upload } from 'lucide-react';
import { api } from '../api';
import type { SvgComponent } from '../types';

interface Props {
  components: SvgComponent[];
  onBack: () => void;
  onComponentCreated: (comp: SvgComponent) => void;
  onComponentDeleted: (id: string) => void;
}

interface DrawnShape {
  id: string;
  kind: 'circle' | 'rect' | 'line';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  fill: string;
  strokeWidth: number;
}

const STICKMAN_PRESET: DrawnShape[] = [
  { id: 'head', kind: 'circle', x1: 60, y1: 28, x2: 74, y2: 42, stroke: '#1e293b', fill: 'none', strokeWidth: 4 },
  { id: 'torso', kind: 'line', x1: 60, y1: 42, x2: 60, y2: 96, stroke: '#1e293b', fill: 'none', strokeWidth: 4 },
  { id: 'armL', kind: 'line', x1: 60, y1: 56, x2: 32, y2: 82, stroke: '#1e293b', fill: 'none', strokeWidth: 4 },
  { id: 'armR', kind: 'line', x1: 60, y1: 56, x2: 88, y2: 82, stroke: '#1e293b', fill: 'none', strokeWidth: 4 },
  { id: 'legL', kind: 'line', x1: 60, y1: 96, x2: 40, y2: 142, stroke: '#1e293b', fill: 'none', strokeWidth: 4 },
  { id: 'legR', kind: 'line', x1: 60, y1: 96, x2: 80, y2: 142, stroke: '#1e293b', fill: 'none', strokeWidth: 4 },
];

export function ComponentStudioScreen({ components, onBack, onComponentCreated, onComponentDeleted }: Props) {
  const [tab, setTab] = useState<'draw' | 'import'>('draw');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SvgComponent['category']>('Characters');
  const [strokeColor, setStrokeColor] = useState('#1e293b');
  const [tool, setTool] = useState<'line' | 'circle' | 'rect'>('line');
  const [shapes, setShapes] = useState<DrawnShape[]>(STICKMAN_PRESET);
  const [draftShape, setDraftShape] = useState<DrawnShape | null>(null);
  const [rawSvg, setRawSvg] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const buildSvgFromShapes = (list: DrawnShape[]) => {
    const inner = list
      .map((s) => {
        if (s.kind === 'line') {
          return `<line x1="${Math.round(s.x1)}" y1="${Math.round(s.y1)}" x2="${Math.round(s.x2)}" y2="${Math.round(s.y2)}" stroke="${s.stroke}" stroke-width="${s.strokeWidth}" stroke-linecap="round"/>`;
        }
        if (s.kind === 'circle') {
          const r = Math.max(4, Math.hypot(s.x2 - s.x1, s.y2 - s.y1));
          return `<circle cx="${Math.round(s.x1)}" cy="${Math.round(s.y1)}" r="${Math.round(r)}" fill="none" stroke="${s.stroke}" stroke-width="${s.strokeWidth}"/>`;
        }
        const x = Math.min(s.x1, s.x2);
        const y = Math.min(s.y1, s.y2);
        const w = Math.max(6, Math.abs(s.x2 - s.x1));
        const h = Math.max(6, Math.abs(s.y2 - s.y1));
        return `<rect x="${Math.round(x)}" y="${Math.round(y)}" width="${Math.round(w)}" height="${Math.round(h)}" fill="none" stroke="${s.stroke}" stroke-width="${s.strokeWidth}"/>`;
      })
      .join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160">${inner}</svg>`;
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setStatusMsg('Please enter a component name.');
      return;
    }
    const svgContent = tab === 'draw' ? buildSvgFromShapes(shapes) : rawSvg;
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await api.createComponent(name.trim(), category, svgContent, tab === 'draw' ? '0 0 120 160' : undefined);
      onComponentCreated(res.component);
      setName('');
      setStatusMsg('Saved to local SQLite library!');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Failed to save');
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

  return (
    <div style={{ minHeight: '100vh', padding: '24px 32px', maxWidth: 1200, margin: '0 auto' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <button onClick={onBack} style={btnStyle}>
          <ArrowLeft size={16} /> Back to Storyboard Canvas
        </button>
        <h1 style={{ margin: 0, fontSize: 20 }}>SVG Component Studio</h1>
        <div style={{ fontSize: 13, color: '#94a3b8' }}>{components.length} shared entities in DB</div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '460px 1fr', gap: 24 }}>
        <div style={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 12, padding: 20 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <button onClick={() => setTab('draw')} style={{ ...btnStyle, flex: 1, background: tab === 'draw' ? '#2563eb' : '#1e293b' }}>
              Draw / Stickman Builder
            </button>
            <button onClick={() => setTab('import')} style={{ ...btnStyle, flex: 1, background: tab === 'import' ? '#2563eb' : '#1e293b' }}>
              Import .SVG
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: 10, marginBottom: 14 }}>
            <input
              placeholder="Component Name (e.g. Hero Pose)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={inputStyle}
            />
            <select value={category} onChange={(e) => setCategory(e.target.value as SvgComponent['category'])} style={inputStyle}>
              <option value="Characters">Characters</option>
              <option value="Props">Props</option>
              <option value="Camera/FX">Camera/FX</option>
              <option value="Environments">Environments</option>
            </select>
          </div>

          {tab === 'draw' ? (
            <>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10, flexWrap: 'wrap' }}>
                <button onClick={() => setTool('line')} style={{ ...btnStyle, background: tool === 'line' ? '#2563eb' : '#1e293b' }}>
                  <Minus size={14} /> Line
                </button>
                <button onClick={() => setTool('circle')} style={{ ...btnStyle, background: tool === 'circle' ? '#2563eb' : '#1e293b' }}>
                  <Circle size={14} /> Circle
                </button>
                <button onClick={() => setTool('rect')} style={{ ...btnStyle, background: tool === 'rect' ? '#2563eb' : '#1e293b' }}>
                  <Square size={14} /> Rect
                </button>
                <input type="color" value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)} title="Stroke Color" />
                <button onClick={() => setShapes(STICKMAN_PRESET)} style={btnStyle}>
                  Stickman Preset
                </button>
                <button onClick={() => setShapes([])} style={btnStyle}>
                  Clear
                </button>
              </div>
              <svg
                viewBox="0 0 120 160"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                style={{
                  width: '100%',
                  height: 320,
                  background: '#ffffff',
                  borderRadius: 8,
                  cursor: 'crosshair',
                  touchAction: 'none',
                }}
              >
                {[...shapes, ...(draftShape ? [draftShape] : [])].map((s) => {
                  if (s.kind === 'line') {
                    return <line key={s.id} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={s.stroke} strokeWidth={s.strokeWidth} strokeLinecap="round" />;
                  }
                  if (s.kind === 'circle') {
                    const r = Math.max(4, Math.hypot(s.x2 - s.x1, s.y2 - s.y1));
                    return <circle key={s.id} cx={s.x1} cy={s.y1} r={r} fill="none" stroke={s.stroke} strokeWidth={s.strokeWidth} />;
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
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ ...btnStyle, justifyContent: 'center', borderStyle: 'dashed' }}>
                <Upload size={15} /> Choose .svg File
                <input type="file" accept=".svg,image/svg+xml" onChange={handleFileUpload} style={{ display: 'none' }} />
              </label>
              <textarea
                rows={10}
                placeholder="Or paste raw <svg>...</svg> markup here"
                value={rawSvg}
                onChange={(e) => setRawSvg(e.target.value)}
                style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12 }}
              />
            </div>
          )}

          {statusMsg && <div style={{ marginTop: 10, fontSize: 13, color: '#93c5fd' }}>{statusMsg}</div>}
          <button
            onClick={handleSave}
            disabled={saving}
            style={{ ...btnStyle, width: '100%', justifyContent: 'center', marginTop: 14, background: '#16a34a', border: 'none' }}
          >
            <Plus size={16} /> {saving ? 'Saving...' : 'Save Component to Shared DB'}
          </button>
        </div>

        <div style={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 12, padding: 20 }}>
          <h2 style={{ margin: '0 0 14px', fontSize: 16 }}>Shared SVG Component Library</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
            {components.map((comp) => (
              <div
                key={comp.id}
                style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 10, padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}
              >
                <div
                  style={{ height: 84, background: '#fff', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 6 }}
                  dangerouslySetInnerHTML={{ __html: comp.svg_content }}
                />
                <div style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {comp.name}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, color: '#64748b' }}>
                  <span>{comp.category}</span>
                  {comp.is_builtin ? (
                    <Check size={12} color="#10b981" />
                  ) : (
                    <button
                      onClick={async () => {
                        await api.deleteComponent(comp.id);
                        onComponentDeleted(comp.id);
                      }}
                      style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', padding: 0 }}
                      title="Delete component"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '8px 12px',
  borderRadius: 8,
  border: '1px solid #334155',
  background: '#1e293b',
  color: '#f1f5f9',
  cursor: 'pointer',
  fontSize: 13,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid #334155',
  background: '#0f172a',
  color: '#f1f5f9',
  fontSize: 13,
};
