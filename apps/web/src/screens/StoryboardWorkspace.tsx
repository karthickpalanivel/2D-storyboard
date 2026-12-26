import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  FlipHorizontal,
  Folder,
  Hand,
  Layers,
  MousePointer2,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Plus,
  Search,
  SlidersHorizontal,
  Square,
  Trash2,
  Wifi,
  WifiOff,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { api } from '../api';
import { Topbar, type AppScreen, type AppTheme } from '../components/Topbar';
import { useSceneSync } from '../hooks/useSceneSync';
import type { Act, CanvasElement, Project, Scene, Sequence, StoryboardFrame, SvgComponent, User } from '../types';
import {
  clampElementPosition,
  filterComponents,
  formatTotalDuration,
  getFrameDimensions,
  nextFramePosition,
} from '../utils/storyboard';

interface Props {
  user: User;
  project: Project;
  components: SvgComponent[];
  theme: AppTheme;
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreen) => void;
  onBackToProjects: () => void;
  onOpenComponentStudio: () => void;
  onComponentCreated: (comp: SvgComponent) => void;
  onComponentDeleted: (id: string) => void;
  onLogout: () => void;
}

interface GroupModalState {
  type: 'act' | 'sequence' | 'scene';
  parentId?: string;
}

const FOLDER_COLORS = [
  'var(--folder-sand)',
  'var(--folder-violet)',
  'var(--folder-green)',
  'var(--folder-orange)',
  'var(--folder-blue)',
  'var(--folder-teal)',
];

export function StoryboardWorkspace({
  user,
  project,
  components,
  theme,
  onToggleTheme,
  onNavigate,
  onBackToProjects,
  onOpenComponentStudio,
  onComponentCreated,
  onComponentDeleted,
  onLogout,
}: Props) {
  const [acts, setActs] = useState<Act[]>([]);
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [activeSceneId, setActiveSceneId] = useState<string | null>(null);

  const [leftTab, setLeftTab] = useState<'assets' | 'groups'>('assets');
  const [leftOpen, setLeftOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 860 : true));
  const [rightOpen, setRightOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 860 : false));
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const [zoom, setZoom] = useState(() => (typeof window !== 'undefined' && window.innerWidth <= 640 ? 0.65 : 0.9));
  const [pan, setPan] = useState({ x: 24, y: 24 });
  const [isPanning, setIsPanning] = useState(false);
  const [toolMode, setToolMode] = useState<'select' | 'hand'>('select');
  const [spaceHeld, setSpaceHeld] = useState(false);
  const panStart = useRef<{ x: number; y: number } | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);

  const [selectedFrameId, setSelectedFrameId] = useState<string | null>(null);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [hoveredElementId, setHoveredElementId] = useState<string | null>(null);
  const dragElRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);
  const resizeElRef = useRef<{ id: string; startX: number; startY: number; origW: number; origH: number } | null>(null);

  const [animaticPlaying, setAnimaticPlaying] = useState(false);
  const [animaticIndex, setAnimaticIndex] = useState(0);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [groupModal, setGroupModal] = useState<GroupModalState | null>(null);
  const [groupTitle, setGroupTitle] = useState('');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const { connectionState, frames, elements, remoteCursors, upsertFrame, deleteFrame, upsertElement, deleteElement, sendCursor } =
    useSceneSync(activeSceneId, {
      onComponentAdded: onComponentCreated,
      onComponentDeleted: onComponentDeleted,
    });

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const loadHierarchy = async () => {
    try {
      const res = await api.getHierarchy(project.id);
      setActs(res.acts);
      setSequences(res.sequences);
      setScenes(res.scenes);
      if (!activeSceneId && res.scenes.length > 0) {
        setActiveSceneId(res.scenes[0].id);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load scene hierarchy');
    }
  };

  useEffect(() => {
    void loadHierarchy();
  }, [project.id]);

  // Track responsive compact breakpoint (tablet portrait & mobile)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 860px)');
    const sync = () => {
      const compact = mq.matches;
      setIsCompact(compact);
      if (compact) {
        setLeftOpen(false);
        setRightOpen(false);
      } else {
        setLeftOpen(true);
      }
    };
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Global keyboard shortcuts (including Ctrl+K command palette)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((open) => !open);
        setPaletteQuery('');
        return;
      }

      if (e.key === 'Escape') {
        if (paletteOpen) {
          setPaletteOpen(false);
          return;
        }
        if (groupModal) {
          setGroupModal(null);
          return;
        }
        if (animaticPlaying) {
          setAnimaticPlaying(false);
          return;
        }
        if (isCompact && (leftOpen || rightOpen)) {
          setLeftOpen(false);
          setRightOpen(false);
          return;
        }
        setSelectedElementId(null);
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        setSpaceHeld(true);
        return;
      }
      if (e.key === 'v' || e.key === 'V') {
        setToolMode('select');
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setToolMode('hand');
        return;
      }
      if (!selectedElementId) return;
      const el = elements.find((item) => item.id === selectedElementId);
      if (!el) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteElement(el.id);
        setSelectedElementId(null);
        return;
      }

      const step = e.shiftKey ? 10 : 2;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        upsertElement({ ...el, x: el.x - step });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        upsertElement({ ...el, x: el.x + step });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        upsertElement({ ...el, y: el.y - step });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        upsertElement({ ...el, y: el.y + step });
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpaceHeld(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [selectedElementId, elements, paletteOpen, groupModal, animaticPlaying]);

  // Animatic playback loop
  useEffect(() => {
    if (!animaticPlaying || frames.length === 0) return;
    const currentFrame = frames[animaticIndex] ?? frames[0];
    const timer = window.setTimeout(() => {
      if (animaticIndex + 1 < frames.length) {
        setAnimaticIndex((i) => i + 1);
      } else {
        setAnimaticPlaying(false);
        setAnimaticIndex(0);
      }
    }, Math.max(600, (currentFrame?.durationSec ?? 2) * 1000));
    return () => clearTimeout(timer);
  }, [animaticPlaying, animaticIndex, frames]);

  const focusFrame = (f: StoryboardFrame) => {
    setSelectedFrameId(f.id);
    setSelectedElementId(null);
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      setPan({
        x: Math.round(rect.width / 2 - (f.x + f.width / 2) * zoom),
        y: Math.round(rect.height / 2 - (f.y + f.height / 2) * zoom),
      });
    }
  };

  const handleAddFrame = () => {
    const dims = getFrameDimensions(project.aspect_ratio);
    const pos = nextFramePosition(frames.length, dims);
    const frame: StoryboardFrame = {
      id: crypto.randomUUID(),
      shotNumber: pos.shotNumber,
      shotSize: 'MS',
      cameraMove: 'Static',
      durationSec: 3,
      notes: '',
      x: pos.x,
      y: pos.y,
      width: dims.width,
      height: dims.height,
    };
    upsertFrame(frame);
    setSelectedFrameId(frame.id);
    setSelectedElementId(null);
  };

  const handleCreateGroupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupModal || !groupTitle.trim()) return;
    try {
      const res = await api.createGroup(project.id, groupModal.type, groupTitle.trim(), groupModal.parentId);
      await loadHierarchy();
      if (groupModal.type === 'scene') {
        setActiveSceneId(res.id);
      }
      setGroupModal(null);
      setGroupTitle('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not create item');
    }
  };

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left - pan.x) / zoom,
      y: (clientY - rect.top - pan.y) / zoom,
    };
  };

  const placeComponentIntoFrame = (comp: SvgComponent, targetFrame: StoryboardFrame, rawX?: number, rawY?: number) => {
    const pos = clampElementPosition(
      rawX ?? (targetFrame.width - 80) / 2,
      rawY ?? (targetFrame.height - 80) / 2,
      targetFrame.width,
      targetFrame.height,
      70
    );
    const el: CanvasElement = {
      id: crypto.randomUUID(),
      frameId: targetFrame.id,
      componentId: comp.id,
      name: comp.name,
      svgContent: comp.svg_content,
      x: pos.x,
      y: pos.y,
      width: 80,
      height: 80,
      rotation: 0,
      flipX: false,
      opacity: 1,
    };
    upsertElement(el);
    setSelectedElementId(el.id);
    setSelectedFrameId(targetFrame.id);
  };

  const handleDropOnCanvas = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const compId = e.dataTransfer.getData('application/x-filmlet-component');
    if (!compId) return;
    const comp = components.find((c) => c.id === compId);
    if (!comp) return;

    const pt = toCanvasCoords(e.clientX, e.clientY);
    const targetFrame =
      frames.find((f) => pt.x >= f.x && pt.x <= f.x + f.width && pt.y >= f.y && pt.y <= f.y + f.height) ??
      frames[0];

    if (!targetFrame) {
      showToast('Add a Shot Frame first (+ Add Shot) before dropping SVG assets.');
      return;
    }

    placeComponentIntoFrame(comp, targetFrame, pt.x - targetFrame.x - 35, pt.y - targetFrame.y - 35);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Two-finger pinch-to-zoom on touch screens
    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (!pinchStartRef.current) {
        pinchStartRef.current = { dist: Math.max(1, dist), zoom };
      } else {
        const nextZoom = pinchStartRef.current.zoom * (dist / pinchStartRef.current.dist);
        setZoom(Math.max(0.3, Math.min(2, +nextZoom.toFixed(2))));
      }
      return;
    }

    if (isPanning && panStart.current) {
      setPan({ x: e.clientX - panStart.current.x, y: e.clientY - panStart.current.y });
      return;
    }

    const pt = toCanvasCoords(e.clientX, e.clientY);
    sendCursor(pt.x, pt.y, selectedElementId);

    if (resizeElRef.current) {
      const res = resizeElRef.current;
      const el = elements.find((item) => item.id === res.id);
      if (!el) return;
      const dx = (e.clientX - res.startX) / zoom;
      const dy = (e.clientY - res.startY) / zoom;
      upsertElement({
        ...el,
        width: Math.max(24, Math.round(res.origW + dx)),
        height: Math.max(24, Math.round(res.origH + dy)),
      });
      return;
    }

    if (dragElRef.current) {
      const drag = dragElRef.current;
      const el = elements.find((item) => item.id === drag.id);
      if (!el) return;
      const dx = (e.clientX - drag.startX) / zoom;
      const dy = (e.clientY - drag.startY) / zoom;
      upsertElement({ ...el, x: Math.round(drag.origX + dx), y: Math.round(drag.origY + dy) });
    }
  };

  const handleCanvasPointerUp = (e?: React.PointerEvent<HTMLElement>) => {
    if (e) activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (activePointersRef.current.size === 0) {
      setIsPanning(false);
      panStart.current = null;
      dragElRef.current = null;
      resizeElRef.current = null;
    }
  };

  const selectedElement = elements.find((e) => e.id === selectedElementId) ?? null;
  const selectedFrame = frames.find((f) => f.id === selectedFrameId) ?? null;
  const selectedFrameIndex = selectedFrameId ? frames.findIndex((f) => f.id === selectedFrameId) : -1;

  const activeScene = scenes.find((s) => s.id === activeSceneId);
  const activeSequence = sequences.find((q) => q.id === activeScene?.sequence_id);
  const activeAct = acts.find((a) => a.id === activeSequence?.act_id);

  const filteredComponents = useMemo(
    () => filterComponents(components, searchTerm, categoryFilter),
    [components, searchTerm, categoryFilter]
  );

  const totalDuration = useMemo(() => formatTotalDuration(frames), [frames]);

  // Command palette entries
  const paletteItems = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    const list: Array<{ group: string; id: string; title: string; sub: string; action: () => void; badge?: string }> = [];

    const actions = [
      { id: 'act-add-frame', title: 'Add Shot Frame', sub: 'Insert next numbered shot in current scene', action: handleAddFrame, badge: 'Action' },
      {
        id: 'act-animatic',
        title: animaticPlaying ? 'Stop Animatic' : 'Play Animatic Preview',
        sub: frames.length ? `Preview ${frames.length} shot(s) (${totalDuration})` : 'Add a shot first',
        action: () => {
          if (frames.length === 0) {
            showToast('Add a Shot Frame first to play the animatic.');
            return;
          }
          setAnimaticIndex(0);
          setAnimaticPlaying((p) => !p);
        },
        badge: 'Play',
      },
      { id: 'act-studio', title: 'Open SVG Component Studio', sub: 'Draw or import custom SVG entities', action: onOpenComponentStudio, badge: 'View' },
      { id: 'act-theme', title: theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Paper Mode', sub: 'Toggle UI theme palette', action: onToggleTheme, badge: 'Theme' },
      { id: 'act-projects', title: 'Back to Projects', sub: 'Return to studio dashboard', action: onBackToProjects, badge: 'View' },
    ];

    for (const a of actions) {
      if (!q || a.title.toLowerCase().includes(q) || a.sub.toLowerCase().includes(q)) {
        list.push({ group: 'Quick Actions', ...a });
      }
    }

    for (const f of frames) {
      const title = `Shot ${f.shotNumber} — ${f.shotSize}`;
      const sub = `${f.cameraMove} · ${f.durationSec}s${f.notes ? ` · ${f.notes}` : ''}`;
      if (!q || title.toLowerCase().includes(q) || sub.toLowerCase().includes(q)) {
        list.push({ group: 'Shots in Scene', id: f.id, title, sub, action: () => focusFrame(f), badge: `${f.durationSec}s` });
      }
    }

    for (const sc of scenes) {
      if (!q || sc.title.toLowerCase().includes(q)) {
        list.push({ group: 'Scenes', id: sc.id, title: sc.title, sub: 'Switch active scene board', action: () => setActiveSceneId(sc.id), badge: 'Scene' });
      }
    }

    for (const c of components) {
      if (!q || c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)) {
        list.push({
          group: 'SVG Components',
          id: c.id,
          title: c.name,
          sub: `Place into ${selectedFrame ? `Shot ${selectedFrame.shotNumber}` : 'first frame'} (${c.category})`,
          action: () => {
            const target = selectedFrame ?? frames[0];
            if (!target) {
              showToast('Add a Shot Frame first (+ Add Shot) before placing assets.');
              return;
            }
            placeComponentIntoFrame(c, target);
          },
          badge: c.category,
        });
      }
    }

    return list;
  }, [paletteQuery, frames, scenes, components, selectedFrame, animaticPlaying, theme, totalDuration]);

  const groupedPalette = useMemo(() => {
    const map = new Map<string, typeof paletteItems>();
    for (const item of paletteItems) {
      const arr = map.get(item.group) ?? [];
      arr.push(item);
      map.set(item.group, arr);
    }
    return Array.from(map.entries());
  }, [paletteItems]);

  return (
    <div className="workbench-shell">
      <Topbar
        user={user}
        activeScreen="workspace"
        hasActiveProject={true}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onNavigate={onNavigate}
        onOpenSearch={() => {
          setPaletteOpen(true);
          setPaletteQuery('');
        }}
        onLogout={onLogout}
      />

      <div className={`workbench-body ${leftOpen && !isCompact ? '' : 'workbench-body--no-left'}`}>
        {/* Mobile/Tablet Backdrop for Slide-Over Drawers */}
        {isCompact && (leftOpen || rightOpen) && (
          <div
            className="drawer-backdrop"
            onClick={() => {
              setLeftOpen(false);
              setRightOpen(false);
            }}
          />
        )}

        {/* Left Rail: SVG Components & Act/Seq/Scene Tree */}
        {(leftOpen || isCompact) && (
          <aside className={`sheet side-rail ${isCompact ? `side-rail--drawer ${leftOpen ? 'is-open' : ''}` : ''}`}>
            <div className="side-rail__tabs">
              <button
                type="button"
                className={`side-rail__tab ${leftTab === 'assets' ? 'side-rail__tab--active' : ''}`}
                onClick={() => setLeftTab('assets')}
              >
                <Layers size={13} /> Components
              </button>
              <button
                type="button"
                className={`side-rail__tab ${leftTab === 'groups' ? 'side-rail__tab--active' : ''}`}
                onClick={() => setLeftTab('groups')}
              >
                <Folder size={13} /> Scenes
              </button>
              {isCompact && (
                <button
                  type="button"
                  className="btn-icon side-rail__close"
                  onClick={() => setLeftOpen(false)}
                  aria-label="Close sidebar"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {leftTab === 'assets' ? (
              <div className="side-rail__scroll">
                <div style={{ position: 'relative' }}>
                  <Search
                    size={13}
                    style={{ position: 'absolute', left: 9, top: 9, color: 'var(--muted)', pointerEvents: 'none' }}
                  />
                  <input
                    className="input input--sm"
                    placeholder="Search SVGs…"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ paddingLeft: 29 }}
                  />
                </div>

                <select
                  className="select select--sm"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  <option value="Expressions">Expressions (Faces)</option>
                  <option value="Characters">Characters</option>
                  <option value="Vehicles">Vehicles</option>
                  <option value="Buildings">Buildings</option>
                  <option value="Props">Props</option>
                  <option value="Camera/FX">Camera/FX</option>
                  <option value="Environments">Environments</option>
                </select>

                <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>
                  Drag onto a frame (or click to drop into selected shot):
                </div>

                <div className="asset-grid">
                  {filteredComponents.map((comp) => (
                    <div
                      key={comp.id}
                      className="asset-tile"
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('application/x-filmlet-component', comp.id)}
                      onClick={() => {
                        const target = selectedFrame ?? frames[0];
                        if (!target) {
                          showToast('Add a Shot Frame first (+ Add Shot).');
                          return;
                        }
                        placeComponentIntoFrame(comp, target);
                        if (isCompact) setLeftOpen(false);
                      }}
                      title={`${comp.name} (${comp.category}) — drag or click`}
                    >
                      <div
                        className="asset-tile__preview"
                        dangerouslySetInnerHTML={{ __html: comp.svg_content }}
                      />
                      <span className="asset-tile__name">{comp.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="side-rail__scroll">
                <button
                  type="button"
                  className="btn-pop"
                  onClick={() => {
                    setGroupTitle('');
                    setGroupModal({ type: 'act' });
                  }}
                  style={{ width: '100%' }}
                >
                  <Plus size={13} /> New Act
                </button>

                {acts.map((act, actIdx) => (
                  <div key={act.id} className="tree-act">
                    <div className="tree-act__header">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                        <Folder
                          size={14}
                          fill={FOLDER_COLORS[actIdx % FOLDER_COLORS.length]}
                          color="var(--ink)"
                          strokeWidth={1.6}
                        />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {act.title}
                        </span>
                      </span>
                      <button
                        type="button"
                        className="tree-add-btn"
                        onClick={() => {
                          setGroupTitle('');
                          setGroupModal({ type: 'sequence', parentId: act.id });
                        }}
                      >
                        +Seq
                      </button>
                    </div>

                    <div className="tree-children">
                      {sequences
                        .filter((s) => s.act_id === act.id)
                        .map((seq) => (
                          <div key={seq.id} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <div className="tree-seq__header">
                              <span>{seq.title}</span>
                              <button
                                type="button"
                                className="tree-add-btn"
                                onClick={() => {
                                  setGroupTitle('');
                                  setGroupModal({ type: 'scene', parentId: seq.id });
                                }}
                              >
                                +Scene
                              </button>
                            </div>
                            {scenes
                              .filter((sc) => sc.sequence_id === seq.id)
                              .map((sc) => (
                                <button
                                  key={sc.id}
                                  type="button"
                                  className={`tree-scene ${activeSceneId === sc.id ? 'tree-scene--active' : ''}`}
                                  onClick={() => {
                                    setActiveSceneId(sc.id);
                                    if (isCompact) setLeftOpen(false);
                                  }}
                                >
                                  <Film size={12} />
                                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {sc.title}
                                  </span>
                                </button>
                              ))}
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </aside>
        )}

        {/* Center Stage Sheet + Horizontal Timeline Stepper */}
        <section className="stage-column">
          <div className="sheet stage-sheet">
            <div className="stage-header">
              <div className="stage-header__top">
                <div style={{ minWidth: 0 }}>
                  <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                    <span>{activeAct?.title ?? 'Act'}</span>
                    <ChevronRight size={11} />
                    <span>{activeSequence?.title ?? 'Sequence'}</span>
                    <ChevronRight size={11} />
                    <span style={{ color: 'var(--ink)' }}>{activeScene?.title ?? 'Scene'}</span>
                  </div>
                  <h1 className="stage-title">{project.name}</h1>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span className="pill pill--orange">{project.aspect_ratio}</span>
                  <span className="pill pill--violet">{scenes.length} {scenes.length === 1 ? 'scene' : 'scenes'}</span>
                  <span className={`pill ${connectionState === 'connected' ? 'pill--green' : 'pill--warn'}`}>
                    <span className="pill__dot" />
                    {connectionState === 'connected' ? <Wifi size={11} /> : <WifiOff size={11} />}
                    {connectionState === 'connected' ? 'LAN Live' : connectionState === 'connecting' ? 'Syncing…' : 'Offline Cache'}
                  </span>
                </div>
              </div>

              <div className="stage-controls">
                <div className="chip-strip">
                  <div className="chip" data-level={frames.length > 0 ? 'good' : 'warn'}>
                    <span className="chip__label">Shots</span>
                    <span className="chip__value">{frames.length}</span>
                  </div>
                  <div className="chip" data-level={elements.length > 0 ? 'good' : undefined}>
                    <span className="chip__label">Elements</span>
                    <span className="chip__value">{elements.length}</span>
                  </div>
                  <div className="chip" data-level="good">
                    <span className="chip__label">
                      <Clock size={9} /> Runtime
                    </span>
                    <span className="chip__value">{totalDuration}</span>
                  </div>
                  <div className="chip">
                    <span className="chip__label">Zoom</span>
                    <span className="chip__value">{Math.round(zoom * 100)}%</span>
                  </div>
                </div>

                <div className="stage-toolbar-actions">
                  <button
                    type="button"
                    className={`btn-ghost ${isCompact && leftOpen ? 'btn-ghost--active' : ''}`}
                    style={{ padding: isCompact ? '6px 9px' : '6px 8px' }}
                    onClick={() => {
                      if (isCompact) setRightOpen(false);
                      setLeftOpen((o) => !o);
                    }}
                    title={leftOpen ? 'Collapse assets/scenes' : 'Open assets/scenes'}
                    aria-label={leftOpen ? 'Collapse sidebar' : 'Expand sidebar'}
                  >
                    {leftOpen ? <PanelLeftClose size={14} /> : <PanelLeftOpen size={14} />}
                    {isCompact && <span>Assets</span>}
                  </button>

                  {isCompact && (
                    <button
                      type="button"
                      className={`btn-ghost ${rightOpen ? 'btn-ghost--active' : ''}`}
                      style={{ padding: '6px 9px' }}
                      onClick={() => {
                        setLeftOpen(false);
                        setRightOpen((o) => !o);
                      }}
                      title="Open shot/element inspector"
                    >
                      <SlidersHorizontal size={14} />
                      <span>Inspect</span>
                      {(selectedElement || selectedFrame) && (
                        <span className="pill__dot" style={{ marginLeft: 1 }} />
                      )}
                    </button>
                  )}

                  <div className="tool-group">
                    <button
                      type="button"
                      className={`btn-icon ${toolMode === 'select' && !spaceHeld ? 'btn-icon--active' : ''}`}
                      style={{ width: 28, height: 26, border: toolMode === 'select' && !spaceHeld ? undefined : 'none' }}
                      onClick={() => setToolMode('select')}
                      title="Select Tool (V)"
                    >
                      <MousePointer2 size={13} />
                    </button>
                    <button
                      type="button"
                      className={`btn-icon ${toolMode === 'hand' || spaceHeld ? 'btn-icon--active' : ''}`}
                      style={{ width: 28, height: 26, border: toolMode === 'hand' || spaceHeld ? undefined : 'none' }}
                      onClick={() => setToolMode('hand')}
                      title="Hand / Pan Tool (H or Space)"
                    >
                      <Hand size={13} />
                    </button>
                  </div>

                  <div className="tool-group">
                    <button
                      type="button"
                      className="btn-icon"
                      style={{ width: 26, height: 26, border: 'none' }}
                      onClick={() => setZoom((z) => Math.max(0.3, +(z - 0.1).toFixed(1)))}
                      title="Zoom out"
                    >
                      <ZoomOut size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon"
                      style={{ width: 26, height: 26, border: 'none' }}
                      onClick={() => setZoom((z) => Math.min(2, +(z + 0.1).toFixed(1)))}
                      title="Zoom in"
                    >
                      <ZoomIn size={13} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      if (frames.length === 0) {
                        showToast('Add a Shot Frame first to preview the animatic.');
                        return;
                      }
                      setAnimaticIndex(0);
                      setAnimaticPlaying((p) => !p);
                    }}
                  >
                    {animaticPlaying ? <Square size={12} /> : <Play size={12} />}
                    {animaticPlaying ? 'Stop' : 'Animatic'}
                  </button>

                  <button type="button" className="btn-pop" onClick={handleAddFrame}>
                    <Plus size={14} /> Add Shot
                  </button>
                </div>
              </div>
            </div>

            {/* Infinite Isometric Diamond-Grid Stage */}
            <main
              ref={canvasRef}
              className="canvas-viewport iso-grid"
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDropOnCanvas}
              onPointerDown={(e) => {
                activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
                if (activePointersRef.current.size === 2) {
                  setIsPanning(false);
                  dragElRef.current = null;
                  resizeElRef.current = null;
                  return;
                }
                const handActive = toolMode === 'hand' || spaceHeld;
                const isBackground =
                  e.target === canvasRef.current || (e.target as HTMLElement)?.dataset?.canvasStage === 'true';
                if (handActive || e.button === 1 || e.altKey || isBackground) {
                  setIsPanning(true);
                  panStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
                  if (isBackground && !handActive) {
                    setSelectedElementId(null);
                    setSelectedFrameId(null);
                  }
                }
              }}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUp}
              onPointerCancel={handleCanvasPointerUp}
              onWheel={(e) => {
                if (e.ctrlKey || e.metaKey) {
                  e.preventDefault();
                  setZoom((z) => Math.max(0.3, Math.min(2, +(z - e.deltaY * 0.001).toFixed(2))));
                } else {
                  setPan((p) => ({ x: p.x - e.deltaX, y: p.y - e.deltaY }));
                }
              }}
              style={{
                cursor: isPanning ? 'grabbing' : toolMode === 'hand' || spaceHeld ? 'grab' : 'default',
              }}
            >
              {toastMsg && (
                <div className="callout callout--warn stage-toast" role="status">
                  <div className="callout__icon">!</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span>{toastMsg}</span>
                    <button
                      type="button"
                      onClick={() => setToastMsg(null)}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'inherit', padding: 0, display: 'inline-flex' }}
                      aria-label="Dismiss message"
                    >
                      <X size={13} />
                    </button>
                  </div>
                </div>
              )}

              {frames.length === 0 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'grid',
                    placeItems: 'center',
                    pointerEvents: 'none',
                    padding: 20,
                  }}
                >
                  <div className="sheet" style={{ padding: '22px 26px', textAlign: 'center', maxWidth: 360, pointerEvents: 'auto' }}>
                    <div className="eyebrow" style={{ marginBottom: 4 }}>Empty Scene Canvas</div>
                    <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>Sketch your first shot</div>
                    <div style={{ fontSize: 11.8, color: 'var(--muted)', marginBottom: 14 }}>
                      Add a storyboard frame, then drag SVGs from the left rail onto it.
                    </div>
                    <button type="button" className="btn-pop" onClick={handleAddFrame}>
                      <Plus size={14} /> Add Shot Frame
                    </button>
                  </div>
                </div>
              )}

              <div
                data-canvas-stage="true"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: '0 0',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: 4000,
                  height: 4000,
                }}
              >
                {frames.map((frame) => {
                  const frameEls = elements.filter((el) => el.frameId === frame.id);
                  const isSelected = selectedFrameId === frame.id;
                  return (
                    <div
                      key={frame.id}
                      className="shot-card"
                      onPointerDown={(e) => {
                        if (toolMode === 'hand' || spaceHeld) return;
                        e.stopPropagation();
                        setSelectedFrameId(frame.id);
                        setSelectedElementId(null);
                      }}
                      style={{
                        left: frame.x,
                        top: frame.y,
                        width: frame.width,
                      }}
                    >
                      <div className="shot-card__meta">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <span className="pill pill--green" style={{ padding: '1px 7px', fontSize: 10 }}>
                            Shot {frame.shotNumber}
                          </span>
                          <span style={{ fontWeight: 700, color: 'var(--ink-2)' }}>{frame.shotSize}</span>
                          <span>· {frame.cameraMove}</span>
                        </span>
                        <span style={{ fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: 'var(--ink)' }}>
                          {frame.durationSec}s
                        </span>
                      </div>

                      <div
                        className={`shot-card__surface ${isSelected ? 'shot-card__surface--selected' : ''}`}
                        style={{
                          width: frame.width,
                          height: frame.height,
                        }}
                      >
                        {frameEls.map((el) => {
                          const lockedBy = remoteCursors.find((c) => c.selectedId === el.id);
                          const isElSelected = selectedElementId === el.id;
                          const isHovered = hoveredElementId === el.id;
                          return (
                            <div
                              key={el.id}
                              onMouseEnter={() => setHoveredElementId(el.id)}
                              onMouseLeave={() => setHoveredElementId((cur) => (cur === el.id ? null : cur))}
                              onClick={(e) => e.stopPropagation()}
                              onPointerDown={(e) => {
                                if (toolMode === 'hand' || spaceHeld) return;
                                e.stopPropagation();
                                setSelectedElementId(el.id);
                                setSelectedFrameId(frame.id);
                                dragElRef.current = {
                                  id: el.id,
                                  startX: e.clientX,
                                  startY: e.clientY,
                                  origX: el.x,
                                  origY: el.y,
                                };
                              }}
                              style={{
                                position: 'absolute',
                                left: el.x,
                                top: el.y,
                                width: el.width,
                                height: el.height,
                                opacity: el.opacity,
                                transform: `rotate(${el.rotation}deg) scaleX(${el.flipX ? -1 : 1})`,
                                border: isElSelected
                                  ? '2px solid #2f86ce'
                                  : isHovered
                                  ? '1.5px solid #7fc278'
                                  : lockedBy
                                  ? `2px dashed ${lockedBy.cursorColor}`
                                  : '1px solid transparent',
                                cursor: 'move',
                                userSelect: 'none',
                              }}
                            >
                              <div
                                style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
                                dangerouslySetInnerHTML={{ __html: el.svgContent }}
                              />
                              {isElSelected && (
                                <div
                                  className="el-resize-handle"
                                  onPointerDown={(e) => {
                                    e.stopPropagation();
                                    resizeElRef.current = {
                                      id: el.id,
                                      startX: e.clientX,
                                      startY: e.clientY,
                                      origW: el.width,
                                      origH: el.height,
                                    };
                                  }}
                                  title="Drag to resize"
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {frame.notes && <div className="shot-card__notes">{frame.notes}</div>}
                    </div>
                  );
                })}

                {/* Live Teammate Cursors */}
                {remoteCursors.map((rc) => (
                  <div
                    key={rc.userId}
                    style={{
                      position: 'absolute',
                      left: rc.x,
                      top: rc.y,
                      pointerEvents: 'none',
                      zIndex: 50,
                    }}
                  >
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: rc.cursorColor,
                        border: '2px solid #fff',
                        boxShadow: '1px 1px 0 #1d1b18',
                      }}
                    />
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        background: rc.cursorColor,
                        color: '#fff',
                        padding: '1px 6px',
                        borderRadius: 4,
                        border: '1px solid #1d1b18',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {rc.displayName}
                    </span>
                  </div>
                ))}
              </div>

              <div className="canvas-hint canvas-hint--desktop">
                Drag canvas / <span className="kbd">Space</span> pan · Scroll swipe · <span className="kbd">Ctrl</span>+Scroll zoom
              </div>
              <div className="canvas-hint canvas-hint--touch">
                Drag to pan · Pinch to zoom
              </div>
            </main>
          </div>

          {/* Bottom Horizontal Shot Timeline Stepper */}
          <footer className="sheet timeline-sheet">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="eyebrow">In This Scene</span>
              <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--muted)', fontVariantNumeric: 'tabular-nums' }}>
                {frames.length === 0
                  ? '0 shots'
                  : selectedFrameIndex >= 0
                  ? `Shot ${selectedFrameIndex + 1} of ${frames.length}`
                  : `${frames.length} ${frames.length === 1 ? 'shot' : 'shots'} · ${totalDuration}`}
              </span>
            </div>

            {frames.length === 0 ? (
              <div style={{ fontSize: 11.5, color: 'var(--muted)', padding: '6px 0' }}>
                Timeline steps appear here as you add shot frames.
              </div>
            ) : (
              <div className="timeline-rail">
                {frames.map((f, idx) => {
                  const isCurrent = (animaticPlaying && animaticIndex === idx) || selectedFrameId === f.id;
                  const isPassed = selectedFrameIndex >= 0 && idx <= selectedFrameIndex;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      className={`timeline-step ${isCurrent ? 'timeline-step--active' : ''} ${isPassed ? 'timeline-step--passed' : ''}`}
                      onClick={() => focusFrame(f)}
                    >
                      <span className="timeline-step__dot">{f.shotNumber}</span>
                      <span className="timeline-step__label">
                        {f.shotSize} · {f.durationSec}s
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </footer>
        </section>

        {/* Right Guide / Inspector Column */}
        <aside className={`inspector-column ${isCompact ? `inspector-column--drawer sheet ${rightOpen ? 'is-open' : ''}` : ''}`}>
          {isCompact && (
            <div className="inspector-drawer-head">
              <span className="eyebrow">Inspector &amp; Checklist</span>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setRightOpen(false)}
                aria-label="Close inspector"
              >
                <X size={14} />
              </button>
            </div>
          )}
          <div className="sheet inspector-card">
            {selectedElement ? (
              <>
                <div className="inspector-card__header">
                  <div>
                    <div className="eyebrow">Inspector</div>
                    <h2 className="inspector-card__title">{selectedElement.name}</h2>
                  </div>
                  <span className="pill pill--violet">SVG</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
                  <label className="field">
                    <span className="field__label">X</span>
                    <input
                      className="input input--sm"
                      type="number"
                      value={selectedElement.x}
                      onChange={(e) => upsertElement({ ...selectedElement, x: Number(e.target.value) })}
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">Y</span>
                    <input
                      className="input input--sm"
                      type="number"
                      value={selectedElement.y}
                      onChange={(e) => upsertElement({ ...selectedElement, y: Number(e.target.value) })}
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">Size (W/H)</span>
                    <input
                      className="input input--sm"
                      type="number"
                      value={selectedElement.width}
                      onChange={(e) => {
                        const s = Math.max(20, Number(e.target.value));
                        upsertElement({ ...selectedElement, width: s, height: s });
                      }}
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">Rotate (°)</span>
                    <input
                      className="input input--sm"
                      type="number"
                      value={selectedElement.rotation}
                      onChange={(e) => upsertElement({ ...selectedElement, rotation: Number(e.target.value) })}
                    />
                  </label>
                </div>

                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => upsertElement({ ...selectedElement, flipX: !selectedElement.flipX })}
                >
                  <FlipHorizontal size={13} /> Flip Horizontal
                </button>

                <label className="field">
                  <span className="field__label">Opacity ({Math.round(selectedElement.opacity * 100)}%)</span>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={selectedElement.opacity}
                    onChange={(e) => upsertElement({ ...selectedElement, opacity: Number(e.target.value) })}
                    style={{ accentColor: 'var(--ink)' }}
                  />
                </label>

                <button
                  type="button"
                  className="btn-ghost btn-ghost--danger"
                  onClick={() => {
                    deleteElement(selectedElement.id);
                    setSelectedElementId(null);
                  }}
                >
                  <Trash2 size={13} /> Delete Element
                </button>
              </>
            ) : selectedFrame ? (
              <>
                <div className="inspector-card__header">
                  <div>
                    <div className="eyebrow">
                      Shot {selectedFrame.shotNumber} of {frames.length}
                    </div>
                    <h2 className="inspector-card__title">Frame Details</h2>
                  </div>
                  <span className="pill pill--blue">{selectedFrame.shotSize}</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
                  <label className="field">
                    <span className="field__label">Shot #</span>
                    <input
                      className="input input--sm"
                      value={selectedFrame.shotNumber}
                      onChange={(e) => upsertFrame({ ...selectedFrame, shotNumber: e.target.value })}
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">Duration (s)</span>
                    <input
                      className="input input--sm"
                      type="number"
                      min={0.5}
                      step={0.5}
                      value={selectedFrame.durationSec}
                      onChange={(e) => upsertFrame({ ...selectedFrame, durationSec: Number(e.target.value) })}
                    />
                  </label>
                </div>

                <label className="field">
                  <span className="field__label">Shot Size</span>
                  <select
                    className="select select--sm"
                    value={selectedFrame.shotSize}
                    onChange={(e) =>
                      upsertFrame({ ...selectedFrame, shotSize: e.target.value as StoryboardFrame['shotSize'] })
                    }
                  >
                    <option value="EWS">EWS (Extreme Wide)</option>
                    <option value="WS">WS (Wide Shot)</option>
                    <option value="MS">MS (Medium Shot)</option>
                    <option value="MCU">MCU (Medium Close-Up)</option>
                    <option value="CU">CU (Close-Up)</option>
                    <option value="ECU">ECU (Extreme Close-Up)</option>
                  </select>
                </label>

                <label className="field">
                  <span className="field__label">Camera Movement</span>
                  <select
                    className="select select--sm"
                    value={selectedFrame.cameraMove}
                    onChange={(e) =>
                      upsertFrame({ ...selectedFrame, cameraMove: e.target.value as StoryboardFrame['cameraMove'] })
                    }
                  >
                    <option value="Static">Static</option>
                    <option value="Pan Left">Pan Left</option>
                    <option value="Pan Right">Pan Right</option>
                    <option value="Tilt Up">Tilt Up</option>
                    <option value="Dolly In">Dolly In</option>
                    <option value="Tracking">Tracking</option>
                  </select>
                </label>

                <label className="field">
                  <span className="field__label">Action / Dialogue Notes</span>
                  <textarea
                    className="textarea textarea--sm"
                    rows={4}
                    placeholder="Camera cue, blocking, or dialogue…"
                    value={selectedFrame.notes}
                    onChange={(e) => upsertFrame({ ...selectedFrame, notes: e.target.value })}
                  />
                </label>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ flex: 1 }}
                    disabled={selectedFrameIndex <= 0}
                    onClick={() => frames[selectedFrameIndex - 1] && focusFrame(frames[selectedFrameIndex - 1])}
                  >
                    <ChevronLeft size={13} /> Prev
                  </button>
                  <button
                    type="button"
                    className="btn-pop"
                    style={{ flex: 1 }}
                    disabled={selectedFrameIndex < 0 || selectedFrameIndex >= frames.length - 1}
                    onClick={() => frames[selectedFrameIndex + 1] && focusFrame(frames[selectedFrameIndex + 1])}
                  >
                    Next <ChevronRight size={13} />
                  </button>
                </div>

                <button
                  type="button"
                  className="btn-ghost btn-ghost--danger"
                  onClick={() => {
                    deleteFrame(selectedFrame.id);
                    setSelectedFrameId(null);
                  }}
                >
                  <Trash2 size={13} /> Delete Frame
                </button>
              </>
            ) : (
              <>
                <div className="inspector-card__header">
                  <div>
                    <div className="eyebrow">Guide</div>
                    <h2 className="inspector-card__title">Ready to Board</h2>
                  </div>
                  <span className="pill pill--green">Tip</span>
                </div>

                <p style={{ margin: 0, fontSize: 12, color: 'var(--ink-2)', lineHeight: 1.6 }}>
                  Select any <strong>Shot Frame</strong> or <strong>SVG Element</strong> on the canvas to tweak framing, camera motion, and transform values.
                </p>

                <div className="callout">
                  <div className="callout__icon">
                    <Layers size={13} />
                  </div>
                  <div>
                    <div className="callout__title">Live Sync Active</div>
                    <div>
                      Signed in as <strong>{user.displayName}</strong>. Changes auto-sync across teammates on your LAN.
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn-ghost" style={{ flex: 1 }} onClick={onOpenComponentStudio}>
                    <Layers size={13} /> Studio
                  </button>
                  <button type="button" className="btn-pop" style={{ flex: 1 }} onClick={handleAddFrame}>
                    <Plus size={13} /> Add Shot
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Checklist / Scene Progress Card */}
          <div className="sheet inspector-card">
            <div className="eyebrow">Scene Checklist</div>
            <div className="checklist">
              <div className="checklist__row">
                <span className={`checklist__box ${frames.length > 0 ? 'checklist__box--done' : ''}`}>
                  {frames.length > 0 && <Check size={11} strokeWidth={3} />}
                </span>
                <span>Add at least one shot frame</span>
              </div>
              <div className="checklist__row">
                <span className={`checklist__box ${elements.length > 0 ? 'checklist__box--done' : ''}`}>
                  {elements.length > 0 && <Check size={11} strokeWidth={3} />}
                </span>
                <span>Place SVG blocking elements</span>
              </div>
              <div className="checklist__row">
                <span className={`checklist__box ${frames.some((f) => f.notes.trim()) ? 'checklist__box--done' : ''}`}>
                  {frames.some((f) => f.notes.trim()) && <Check size={11} strokeWidth={3} />}
                </span>
                <span>Write action or dialogue notes</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, paddingTop: 6, borderTop: '1px solid var(--line)', fontSize: 10.5, color: 'var(--muted)' }}>
              <span><span className="kbd">Ctrl K</span> search</span>
              <span><span className="kbd">V</span> select</span>
              <span><span className="kbd">H</span> pan</span>
              <span><span className="kbd">Del</span> remove</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Inline New Group Modal (Act / Sequence / Scene) */}
      {groupModal && (
        <div className="sx-backdrop sx-backdrop--center" onClick={() => setGroupModal(null)}>
          <form
            className="sx-dialog sx-dialog--sm"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateGroupSubmit}
          >
            <div className="sx-input-row" style={{ justifyContent: 'space-between' }}>
              <div>
                <div className="eyebrow">Hierarchy</div>
                <strong style={{ fontSize: 15 }}>New {groupModal.type[0].toUpperCase() + groupModal.type.slice(1)}</strong>
              </div>
              <button type="button" className="btn-icon" onClick={() => setGroupModal(null)} aria-label="Close">
                <X size={14} />
              </button>
            </div>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label className="field">
                <span className="field__label">Title</span>
                <input
                  className="input"
                  autoFocus
                  required
                  placeholder={`e.g. ${groupModal.type === 'act' ? 'Act 2' : groupModal.type === 'sequence' ? 'Chase Sequence' : 'INT. ROOFTOP - NIGHT'}`}
                  value={groupTitle}
                  onChange={(e) => setGroupTitle(e.target.value)}
                />
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn-ghost" onClick={() => setGroupModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-pop">
                  <Plus size={14} /> Create
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Command Palette (Ctrl + K) */}
      {paletteOpen && (
        <div className="sx-backdrop" onClick={() => setPaletteOpen(false)}>
          <div className="sx-dialog" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Quick command palette">
            <div className="sx-input-row">
              <Search size={16} color="var(--muted)" />
              <input
                className="sx-input"
                autoFocus
                placeholder="Jump to shot, scene, SVG component, or action…"
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
              />
              <span className="kbd">Esc</span>
            </div>
            <div className="sx-list">
              {groupedPalette.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', color: 'var(--muted)', fontSize: 12 }}>
                  No matching shots, scenes, or components.
                </div>
              ) : (
                groupedPalette.map(([group, items]) => (
                  <div key={group}>
                    <div className="sx-group">{group}</div>
                    {items.map((item) => (
                      <button
                        key={`${group}-${item.id}`}
                        type="button"
                        className="sx-item"
                        onClick={() => {
                          item.action();
                          setPaletteOpen(false);
                        }}
                      >
                        <span className="sx-item__left">
                          <span className="sx-item__icon">
                            {group === 'Shots in Scene' ? (
                              <Film size={14} />
                            ) : group === 'Scenes' ? (
                              <Folder size={14} />
                            ) : group === 'SVG Components' ? (
                              <Layers size={14} />
                            ) : (
                              <Play size={13} />
                            )}
                          </span>
                          <span>
                            <div className="sx-item__title">{item.title}</div>
                            <div className="sx-item__sub">{item.sub}</div>
                          </span>
                        </span>
                        {item.badge && <span className="pill" style={{ fontSize: 10 }}>{item.badge}</span>}
                      </button>
                    ))}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Animatic Preview Modal */}
      {animaticPlaying && frames[animaticIndex] && (() => {
        const cur = frames[animaticIndex];
        const maxStageW = typeof window !== 'undefined' ? Math.max(240, Math.min(760, window.innerWidth - 64)) : 640;
        const maxStageH = typeof window !== 'undefined' ? Math.max(180, window.innerHeight - 220) : 420;
        const scale = Math.min(1.35, maxStageW / cur.width, maxStageH / cur.height);
        return (
        <div className="sx-backdrop sx-backdrop--center" onClick={() => setAnimaticPlaying(false)}>
          <div
            className="sx-dialog animatic-dialog"
            style={{ maxWidth: Math.min(820, Math.round(cur.width * scale) + 40) }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sx-input-row animatic-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <span className="pill pill--green">Animatic</span>
                <strong style={{ fontSize: 12.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  Shot {cur.shotNumber} ({cur.shotSize}) · {cur.durationSec}s
                </strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                <button
                  type="button"
                  className="btn-icon"
                  disabled={animaticIndex <= 0}
                  onClick={() => setAnimaticIndex((i) => Math.max(0, i - 1))}
                  title="Previous shot"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  className="btn-icon"
                  disabled={animaticIndex >= frames.length - 1}
                  onClick={() => setAnimaticIndex((i) => Math.min(frames.length - 1, i + 1))}
                  title="Next shot"
                >
                  <ChevronRight size={14} />
                </button>
                <button type="button" className="btn-ghost" onClick={() => setAnimaticPlaying(false)}>
                  <Square size={12} /> Stop
                </button>
              </div>
            </div>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }} className="iso-grid">
              <div
                style={{
                  width: Math.round(cur.width * scale),
                  height: Math.round(cur.height * scale),
                  maxWidth: '100%',
                  background: '#ffffff',
                  borderRadius: 10,
                  border: '2px solid var(--ink)',
                  boxShadow: 'var(--dialog-shadow)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {elements
                  .filter((e) => e.frameId === cur.id)
                  .map((el) => (
                    <div
                      key={el.id}
                      style={{
                        position: 'absolute',
                        left: el.x * scale,
                        top: el.y * scale,
                        width: el.width * scale,
                        height: el.height * scale,
                        transform: `rotate(${el.rotation}deg) scaleX(${el.flipX ? -1 : 1})`,
                        opacity: el.opacity,
                      }}
                      dangerouslySetInnerHTML={{ __html: el.svgContent }}
                    />
                  ))}
              </div>
              {cur.notes && (
                <div className="sheet" style={{ padding: '8px 14px', fontSize: 12, maxWidth: 620, textAlign: 'center' }}>
                  {cur.notes}
                </div>
              )}
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
