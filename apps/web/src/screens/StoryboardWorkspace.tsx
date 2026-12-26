import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  FlipHorizontal,
  Hand,
  Layers,
  MousePointer2,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Plus,
  Search,
  Square,
  Trash2,
  Wifi,
  WifiOff,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { api } from '../api';
import { useSceneSync } from '../hooks/useSceneSync';
import type { Act, CanvasElement, Project, Scene, Sequence, StoryboardFrame, SvgComponent, User } from '../types';

interface Props {
  user: User;
  project: Project;
  components: SvgComponent[];
  onBackToProjects: () => void;
  onOpenComponentStudio: () => void;
}

export function StoryboardWorkspace({
  user,
  project,
  components,
  onBackToProjects,
  onOpenComponentStudio,
}: Props) {
  const [acts, setActs] = useState<Act[]>([]);
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [activeSceneId, setActiveSceneId] = useState<string | null>(null);

  const [leftTab, setLeftTab] = useState<'assets' | 'groups'>('assets');
  const [leftOpen, setLeftOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const [zoom, setZoom] = useState(0.9);
  const [pan, setPan] = useState({ x: 40, y: 40 });
  const [isPanning, setIsPanning] = useState(false);
  const [toolMode, setToolMode] = useState<'select' | 'hand'>('select');
  const [spaceHeld, setSpaceHeld] = useState(false);
  const panStart = useRef<{ x: number; y: number } | null>(null);

  const [selectedFrameId, setSelectedFrameId] = useState<string | null>(null);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [hoveredElementId, setHoveredElementId] = useState<string | null>(null);
  const dragElRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);
  const resizeElRef = useRef<{ id: string; startX: number; startY: number; origW: number; origH: number } | null>(null);

  const [animaticPlaying, setAnimaticPlaying] = useState(false);
  const [animaticIndex, setAnimaticIndex] = useState(0);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const { connectionState, frames, elements, remoteCursors, upsertFrame, deleteFrame, upsertElement, deleteElement, sendCursor } =
    useSceneSync(activeSceneId);

  const loadHierarchy = async () => {
    const res = await api.getHierarchy(project.id);
    setActs(res.acts);
    setSequences(res.sequences);
    setScenes(res.scenes);
    if (!activeSceneId && res.scenes.length > 0) {
      setActiveSceneId(res.scenes[0].id);
    }
  };

  useEffect(() => {
    void loadHierarchy();
  }, [project.id]);

  // Figma-style keyboard shortcuts for tools, panning, and selected SVG elements
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
      if (e.key === 'Escape') {
        setSelectedElementId(null);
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
  }, [selectedElementId, elements]);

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
    }, Math.max(500, (currentFrame?.durationSec ?? 2) * 1000));
    return () => clearTimeout(timer);
  }, [animaticPlaying, animaticIndex, frames]);

  const frameDimensions = () => {
    if (project.aspect_ratio === '2.39:1') return { width: 480, height: 200 };
    if (project.aspect_ratio === '9:16') return { width: 225, height: 400 };
    return { width: 420, height: 236 };
  };

  const handleAddFrame = () => {
    const dims = frameDimensions();
    const nextNum = frames.length + 1;
    const col = (nextNum - 1) % 3;
    const row = Math.floor((nextNum - 1) / 3);
    const frame: StoryboardFrame = {
      id: crypto.randomUUID(),
      shotNumber: String(nextNum),
      shotSize: 'MS',
      cameraMove: 'Static',
      durationSec: 3,
      notes: '',
      x: 40 + col * (dims.width + 48),
      y: 40 + row * (dims.height + 90),
      width: dims.width,
      height: dims.height,
    };
    upsertFrame(frame);
    setSelectedFrameId(frame.id);
    setSelectedElementId(null);
  };

  const handleAddGroup = async (type: 'act' | 'sequence' | 'scene', parentId?: string) => {
    const label = window.prompt(`New ${type} title:`);
    if (!label?.trim()) return;
    const res = await api.createGroup(project.id, type, label.trim(), parentId);
    await loadHierarchy();
    if (type === 'scene') {
      setActiveSceneId(res.id);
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
      alert('Add a Storyboard Frame first (click "+ Add Shot Frame").');
      return;
    }

    const el: CanvasElement = {
      id: crypto.randomUUID(),
      frameId: targetFrame.id,
      componentId: comp.id,
      name: comp.name,
      svgContent: comp.svg_content,
      x: Math.max(0, Math.min(targetFrame.width - 70, pt.x - targetFrame.x - 35)),
      y: Math.max(0, Math.min(targetFrame.height - 70, pt.y - targetFrame.y - 35)),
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

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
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

  const handleCanvasPointerUp = () => {
    setIsPanning(false);
    panStart.current = null;
    dragElRef.current = null;
    resizeElRef.current = null;
  };

  const selectedElement = elements.find((e) => e.id === selectedElementId) ?? null;
  const selectedFrame = frames.find((f) => f.id === selectedFrameId) ?? null;

  const activeScene = scenes.find((s) => s.id === activeSceneId);
  const activeSequence = sequences.find((q) => q.id === activeScene?.sequence_id);
  const activeAct = acts.find((a) => a.id === activeSequence?.act_id);

  const filteredComponents = components.filter((c) => {
    const matchesCat = categoryFilter === 'All' || c.category === categoryFilter;
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Top Toolbar */}
      <header
        style={{
          height: 48,
          background: '#111827',
          borderBottom: '1px solid #1f2937',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={onBackToProjects} style={iconBtnStyle} title="Back to Projects">
            <ArrowLeft size={16} />
          </button>
          <button onClick={() => setLeftOpen((o) => !o)} style={iconBtnStyle} title="Toggle Left Panel">
            {leftOpen ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
          </button>
          <strong style={{ fontSize: 14 }}>{project.name}</strong>
          <span style={{ fontSize: 12, color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <ChevronRight size={13} /> {activeAct?.title ?? 'Act'} <ChevronRight size={13} /> {activeSequence?.title ?? 'Seq'}{' '}
            <ChevronRight size={13} /> <span style={{ color: '#93c5fd' }}>{activeScene?.title ?? 'Scene'}</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ display: 'inline-flex', background: '#0f172a', border: '1px solid #334155', borderRadius: 6, padding: 2 }}>
            <button
              onClick={() => setToolMode('select')}
              style={{
                ...iconBtnStyle,
                border: 'none',
                padding: '4px 8px',
                background: toolMode === 'select' && !spaceHeld ? '#2563eb' : 'transparent',
              }}
              title="Select Tool (V)"
            >
              <MousePointer2 size={14} />
            </button>
            <button
              onClick={() => setToolMode('hand')}
              style={{
                ...iconBtnStyle,
                border: 'none',
                padding: '4px 8px',
                background: toolMode === 'hand' || spaceHeld ? '#2563eb' : 'transparent',
              }}
              title="Hand / Pan Tool (H or hold Space)"
            >
              <Hand size={14} />
            </button>
          </div>
          <button onClick={handleAddFrame} style={{ ...toolbarBtnStyle, background: '#2563eb', borderColor: '#2563eb' }}>
            <Plus size={14} /> Add Shot Frame
          </button>
          <button onClick={onOpenComponentStudio} style={toolbarBtnStyle}>
            <Layers size={14} /> Component Studio
          </button>
          <button
            onClick={() => {
              setAnimaticIndex(0);
              setAnimaticPlaying((p) => !p);
            }}
            style={toolbarBtnStyle}
          >
            {animaticPlaying ? <Square size={13} /> : <Play size={13} />} {animaticPlaying ? 'Stop' : 'Animatic'}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 6 }}>
            <button onClick={() => setZoom((z) => Math.max(0.3, +(z - 0.1).toFixed(1)))} style={iconBtnStyle}>
              <ZoomOut size={14} />
            </button>
            <span style={{ fontSize: 12, minWidth: 42, textAlign: 'center' }}>{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom((z) => Math.min(2, +(z + 0.1).toFixed(1)))} style={iconBtnStyle}>
              <ZoomIn size={14} />
            </button>
          </div>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 12,
              padding: '4px 9px',
              borderRadius: 99,
              background: connectionState === 'connected' ? '#064e3b' : '#7f1d1d',
              color: connectionState === 'connected' ? '#6ee7b7' : '#fca5a5',
            }}
          >
            {connectionState === 'connected' ? <Wifi size={12} /> : <WifiOff size={12} />}
            {connectionState === 'connected' ? 'LAN Live' : 'Offline Cache'}
          </span>
        </div>
      </header>

      {/* Main 3-Pane Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left Sidebar: Groups & Draggable SVG Components */}
        {leftOpen && (
          <aside
            style={{
              width: 270,
              background: '#0f172a',
              borderRight: '1px solid #1f2937',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', borderBottom: '1px solid #1f2937' }}>
              <button
                onClick={() => setLeftTab('assets')}
                style={{
                  flex: 1,
                  padding: '9px 8px',
                  border: 'none',
                  background: leftTab === 'assets' ? '#1e293b' : 'transparent',
                  color: leftTab === 'assets' ? '#fff' : '#94a3b8',
                  fontWeight: 600,
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                SVG Components
              </button>
              <button
                onClick={() => setLeftTab('groups')}
                style={{
                  flex: 1,
                  padding: '9px 8px',
                  border: 'none',
                  background: leftTab === 'groups' ? '#1e293b' : 'transparent',
                  color: leftTab === 'groups' ? '#fff' : '#94a3b8',
                  fontWeight: 600,
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                Acts / Scenes
              </button>
            </div>

            {leftTab === 'assets' ? (
              <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto', flex: 1 }}>
                <div style={{ position: 'relative' }}>
                  <Search size={13} style={{ position: 'absolute', left: 9, top: 9, color: '#64748b' }} />
                  <input
                    placeholder="Search SVGs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ ...smallInputStyle, paddingLeft: 28 }}
                  />
                </div>
                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} style={smallInputStyle}>
                  <option value="All">All Categories</option>
                  <option value="Characters">Characters</option>
                  <option value="Props">Props</option>
                  <option value="Camera/FX">Camera/FX</option>
                  <option value="Environments">Environments</option>
                </select>
                <div style={{ fontSize: 11, color: '#64748b' }}>Drag any SVG onto a frame:</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {filteredComponents.map((comp) => (
                    <div
                      key={comp.id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('application/x-filmlet-component', comp.id)}
                      style={{
                        background: '#1e293b',
                        border: '1px solid #334155',
                        borderRadius: 8,
                        padding: 6,
                        cursor: 'grab',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      <div
                        style={{ height: 54, background: '#fff', borderRadius: 5, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 4 }}
                        dangerouslySetInnerHTML={{ __html: comp.svg_content }}
                      />
                      <span style={{ fontSize: 11, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {comp.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ padding: 12, overflowY: 'auto', flex: 1 }}>
                <button onClick={() => handleAddGroup('act')} style={{ ...toolbarBtnStyle, width: '100%', justifyContent: 'center', marginBottom: 10 }}>
                  <Plus size={13} /> New Act
                </button>
                {acts.map((act) => (
                  <div key={act.id} style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, fontWeight: 700, color: '#cbd5e1', marginBottom: 4 }}>
                      <span>{act.title}</span>
                      <button onClick={() => handleAddGroup('sequence', act.id)} style={miniAddBtn} title="Add Sequence">
                        +Seq
                      </button>
                    </div>
                    {sequences
                      .filter((s) => s.act_id === act.id)
                      .map((seq) => (
                        <div key={seq.id} style={{ paddingLeft: 10, marginBottom: 6 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: '#94a3b8', marginBottom: 3 }}>
                            <span>{seq.title}</span>
                            <button onClick={() => handleAddGroup('scene', seq.id)} style={miniAddBtn} title="Add Scene">
                              +Scene
                            </button>
                          </div>
                          {scenes
                            .filter((sc) => sc.sequence_id === seq.id)
                            .map((sc) => (
                              <button
                                key={sc.id}
                                onClick={() => setActiveSceneId(sc.id)}
                                style={{
                                  display: 'block',
                                  width: '100%',
                                  textAlign: 'left',
                                  padding: '5px 8px',
                                  borderRadius: 6,
                                  border: 'none',
                                  background: activeSceneId === sc.id ? '#2563eb' : 'transparent',
                                  color: activeSceneId === sc.id ? '#fff' : '#cbd5e1',
                                  fontSize: 12,
                                  cursor: 'pointer',
                                  marginBottom: 2,
                                }}
                              >
                                {sc.title}
                              </button>
                            ))}
                        </div>
                      ))}
                  </div>
                ))}
              </div>
            )}
          </aside>
        )}

        {/* Center Infinite Canvas */}
        <main
          ref={canvasRef}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDropOnCanvas}
          onPointerDown={(e) => {
            const handActive = toolMode === 'hand' || spaceHeld;
            const isBackground = e.target === canvasRef.current || (e.target as HTMLElement)?.dataset?.canvasStage === 'true';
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
          onWheel={(e) => {
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault();
              setZoom((z) => Math.max(0.3, Math.min(2, +(z - e.deltaY * 0.001).toFixed(2))));
            } else {
              setPan((p) => ({ x: p.x - e.deltaX, y: p.y - e.deltaY }));
            }
          }}
          style={{
            flex: 1,
            position: 'relative',
            overflow: 'hidden',
            background: 'radial-gradient(#1e293b 1px, transparent 1px) 0 0 / 20px 20px #090d16',
            cursor: isPanning ? 'grabbing' : toolMode === 'hand' || spaceHeld ? 'grab' : 'default',
          }}
        >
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
                  onPointerDown={(e) => {
                    if (toolMode === 'hand' || spaceHeld) return;
                    e.stopPropagation();
                    setSelectedFrameId(frame.id);
                    setSelectedElementId(null);
                  }}
                  style={{
                    position: 'absolute',
                    left: frame.x,
                    top: frame.y,
                    width: frame.width,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4, color: '#94a3b8' }}>
                    <span>
                      <strong style={{ color: '#f1f5f9' }}>Shot {frame.shotNumber}</strong> • {frame.shotSize} • {frame.cameraMove}
                    </span>
                    <span>{frame.durationSec}s</span>
                  </div>
                  <div
                    style={{
                      width: frame.width,
                      height: frame.height,
                      background: '#ffffff',
                      borderRadius: 6,
                      border: isSelected ? '2px solid #3b82f6' : '1px solid #334155',
                      position: 'relative',
                      overflow: 'hidden',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.45)',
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
                              ? '2px solid #2563eb'
                              : isHovered
                              ? '1px solid #60a5fa'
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
                              style={{
                                position: 'absolute',
                                right: -5,
                                bottom: -5,
                                width: 10,
                                height: 10,
                                background: '#ffffff',
                                border: '2px solid #2563eb',
                                borderRadius: 2,
                                cursor: 'nwse-resize',
                              }}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {frame.notes && (
                    <div style={{ marginTop: 4, fontSize: 11, color: '#cbd5e1', background: '#111827', padding: '4px 8px', borderRadius: 4 }}>
                      {frame.notes}
                    </div>
                  )}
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
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: rc.cursorColor, border: '2px solid #fff' }} />
                <span
                  style={{
                    fontSize: 10,
                    background: rc.cursorColor,
                    color: '#fff',
                    padding: '1px 6px',
                    borderRadius: 4,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {rc.displayName}
                </span>
              </div>
            ))}
          </div>

          <div
            style={{
              position: 'absolute',
              right: 12,
              bottom: 12,
              background: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid #1e293b',
              borderRadius: 8,
              padding: '5px 10px',
              fontSize: 11,
              color: '#94a3b8',
              pointerEvents: 'none',
            }}
          >
            Drag empty space or hold Space / Hand (H) to pan • Scroll to swipe • Ctrl+Scroll to zoom
          </div>
        </main>

        {/* Right Sidebar: Context-Sensitive Inspector */}
        <aside style={{ width: 270, background: '#0f172a', borderLeft: '1px solid #1f2937', padding: 14, overflowY: 'auto' }}>
          {selectedElement ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 14 }}>{selectedElement.name}</strong>
                <button
                  onClick={() => {
                    deleteElement(selectedElement.id);
                    setSelectedElementId(null);
                  }}
                  style={{ ...iconBtnStyle, color: '#f87171' }}
                  title="Delete Element"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <label style={labelStyle}>
                  X
                  <input
                    type="number"
                    value={selectedElement.x}
                    onChange={(e) => upsertElement({ ...selectedElement, x: Number(e.target.value) })}
                    style={smallInputStyle}
                  />
                </label>
                <label style={labelStyle}>
                  Y
                  <input
                    type="number"
                    value={selectedElement.y}
                    onChange={(e) => upsertElement({ ...selectedElement, y: Number(e.target.value) })}
                    style={smallInputStyle}
                  />
                </label>
                <label style={labelStyle}>
                  Size (W/H)
                  <input
                    type="number"
                    value={selectedElement.width}
                    onChange={(e) => {
                      const s = Math.max(20, Number(e.target.value));
                      upsertElement({ ...selectedElement, width: s, height: s });
                    }}
                    style={smallInputStyle}
                  />
                </label>
                <label style={labelStyle}>
                  Rotate (°)
                  <input
                    type="number"
                    value={selectedElement.rotation}
                    onChange={(e) => upsertElement({ ...selectedElement, rotation: Number(e.target.value) })}
                    style={smallInputStyle}
                  />
                </label>
              </div>
              <button
                onClick={() => upsertElement({ ...selectedElement, flipX: !selectedElement.flipX })}
                style={toolbarBtnStyle}
              >
                <FlipHorizontal size={14} /> Flip Horizontal
              </button>
              <label style={labelStyle}>
                Opacity ({Math.round(selectedElement.opacity * 100)}%)
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={selectedElement.opacity}
                  onChange={(e) => upsertElement({ ...selectedElement, opacity: Number(e.target.value) })}
                />
              </label>
            </div>
          ) : selectedFrame ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 14 }}>Shot {selectedFrame.shotNumber} Details</strong>
                <button
                  onClick={() => {
                    deleteFrame(selectedFrame.id);
                    setSelectedFrameId(null);
                  }}
                  style={{ ...iconBtnStyle, color: '#f87171' }}
                  title="Delete Frame"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <label style={labelStyle}>
                Shot #
                <input
                  value={selectedFrame.shotNumber}
                  onChange={(e) => upsertFrame({ ...selectedFrame, shotNumber: e.target.value })}
                  style={smallInputStyle}
                />
              </label>
              <label style={labelStyle}>
                Shot Size
                <select
                  value={selectedFrame.shotSize}
                  onChange={(e) => upsertFrame({ ...selectedFrame, shotSize: e.target.value as StoryboardFrame['shotSize'] })}
                  style={smallInputStyle}
                >
                  <option value="EWS">EWS (Extreme Wide)</option>
                  <option value="WS">WS (Wide Shot)</option>
                  <option value="MS">MS (Medium Shot)</option>
                  <option value="MCU">MCU (Medium Close-Up)</option>
                  <option value="CU">CU (Close-Up)</option>
                  <option value="ECU">ECU (Extreme Close-Up)</option>
                </select>
              </label>
              <label style={labelStyle}>
                Camera Movement
                <select
                  value={selectedFrame.cameraMove}
                  onChange={(e) =>
                    upsertFrame({ ...selectedFrame, cameraMove: e.target.value as StoryboardFrame['cameraMove'] })
                  }
                  style={smallInputStyle}
                >
                  <option value="Static">Static</option>
                  <option value="Pan Left">Pan Left</option>
                  <option value="Pan Right">Pan Right</option>
                  <option value="Tilt Up">Tilt Up</option>
                  <option value="Dolly In">Dolly In</option>
                  <option value="Tracking">Tracking</option>
                </select>
              </label>
              <label style={labelStyle}>
                Duration (seconds)
                <input
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={selectedFrame.durationSec}
                  onChange={(e) => upsertFrame({ ...selectedFrame, durationSec: Number(e.target.value) })}
                  style={smallInputStyle}
                />
              </label>
              <label style={labelStyle}>
                Action / Dialogue Notes
                <textarea
                  rows={4}
                  value={selectedFrame.notes}
                  onChange={(e) => upsertFrame({ ...selectedFrame, notes: e.target.value })}
                  style={smallInputStyle}
                />
              </label>
            </div>
          ) : (
            <div style={{ color: '#64748b', fontSize: 13 }}>
              <p style={{ marginTop: 0 }}>
                Select a <strong>Shot Frame</strong> or <strong>SVG Element</strong> to inspect its properties.
              </p>
              <p>
                Signed in as <strong style={{ color: user.cursorColor }}>{user.displayName}</strong>.
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Bottom Shot Timeline */}
      <footer
        style={{
          height: 62,
          background: '#111827',
          borderTop: '1px solid #1f2937',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '0 14px',
          overflowX: 'auto',
        }}
      >
        <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600, marginRight: 4 }}>TIMELINE:</span>
        {frames.map((f, idx) => (
          <button
            key={f.id}
            onClick={() => {
              setSelectedFrameId(f.id);
              setSelectedElementId(null);
              const rect = canvasRef.current?.getBoundingClientRect();
              if (rect) {
                setPan({
                  x: Math.round(rect.width / 2 - (f.x + f.width / 2) * zoom),
                  y: Math.round(rect.height / 2 - (f.y + f.height / 2) * zoom),
                });
              }
            }}
            style={{
              padding: '6px 12px',
              borderRadius: 6,
              border:
                (animaticPlaying && animaticIndex === idx) || selectedFrameId === f.id
                  ? '1px solid #3b82f6'
                  : '1px solid #334155',
              background: animaticPlaying && animaticIndex === idx ? '#1d4ed8' : '#1e293b',
              color: '#f1f5f9',
              fontSize: 12,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Shot {f.shotNumber} ({f.shotSize}) • {f.durationSec}s
          </button>
        ))}
      </footer>

      {/* Animatic Preview Modal */}
      {animaticPlaying && frames[animaticIndex] && (
        <div
          onClick={() => setAnimaticPlaying(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
          }}
        >
          <div style={{ color: '#94a3b8', fontSize: 13, marginBottom: 8 }}>
            Animatic Preview — Shot {frames[animaticIndex].shotNumber} ({frames[animaticIndex].shotSize}) •{' '}
            {frames[animaticIndex].durationSec}s (Click anywhere to close)
          </div>
          <div
            style={{
              width: frames[animaticIndex].width * 1.4,
              height: frames[animaticIndex].height * 1.4,
              background: '#fff',
              borderRadius: 8,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {elements
              .filter((e) => e.frameId === frames[animaticIndex].id)
              .map((el) => (
                <div
                  key={el.id}
                  style={{
                    position: 'absolute',
                    left: el.x * 1.4,
                    top: el.y * 1.4,
                    width: el.width * 1.4,
                    height: el.height * 1.4,
                    transform: `rotate(${el.rotation}deg) scaleX(${el.flipX ? -1 : 1})`,
                    opacity: el.opacity,
                  }}
                  dangerouslySetInnerHTML={{ __html: el.svgContent }}
                />
              ))}
          </div>
          {frames[animaticIndex].notes && (
            <div style={{ marginTop: 12, color: '#f1f5f9', fontSize: 15, maxWidth: 640, textAlign: 'center' }}>
              {frames[animaticIndex].notes}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const iconBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 6,
  borderRadius: 6,
  border: '1px solid #334155',
  background: '#1e293b',
  color: '#e2e8f0',
  cursor: 'pointer',
};

const toolbarBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '6px 10px',
  borderRadius: 6,
  border: '1px solid #334155',
  background: '#1e293b',
  color: '#f1f5f9',
  fontSize: 12,
  fontWeight: 600,
  cursor: 'pointer',
};

const smallInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '6px 8px',
  borderRadius: 6,
  border: '1px solid #334155',
  background: '#1e293b',
  color: '#f1f5f9',
  fontSize: 12,
};

const labelStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  fontSize: 11,
  color: '#94a3b8',
};

const miniAddBtn: React.CSSProperties = {
  background: '#1e293b',
  border: '1px solid #334155',
  borderRadius: 4,
  color: '#93c5fd',
  fontSize: 10,
  padding: '2px 5px',
  cursor: 'pointer',
};
