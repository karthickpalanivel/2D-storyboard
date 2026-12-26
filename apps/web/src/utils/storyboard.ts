import type { Project, StoryboardFrame, SvgComponent } from '../types';

export interface DrawnShape {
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

export function getFrameDimensions(aspectRatio: Project['aspect_ratio']): { width: number; height: number } {
  if (aspectRatio === '2.39:1') return { width: 480, height: 200 };
  if (aspectRatio === '9:16') return { width: 225, height: 400 };
  return { width: 420, height: 236 };
}

export function filterComponents(
  components: SvgComponent[],
  searchTerm: string,
  category: string
): SvgComponent[] {
  const q = searchTerm.trim().toLowerCase();
  return components.filter((c) => {
    const matchesCat = category === 'All' || c.category === category;
    const matchesSearch =
      !q || c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });
}

export function formatTotalDuration(frames: Pick<StoryboardFrame, 'durationSec'>[]): string {
  const total = frames.reduce((sum, f) => sum + (Number.isFinite(f.durationSec) ? Math.max(0, f.durationSec) : 0), 0);
  if (total < 60) return `${Number(total.toFixed(1))}s`;
  const mins = Math.floor(total / 60);
  const secs = Math.round(total % 60);
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export function clampElementPosition(
  x: number,
  y: number,
  frameWidth: number,
  frameHeight: number,
  elementSize = 70
): { x: number; y: number } {
  return {
    x: Math.round(Math.max(0, Math.min(Math.max(0, frameWidth - elementSize), x))),
    y: Math.round(Math.max(0, Math.min(Math.max(0, frameHeight - elementSize), y))),
  };
}

export function nextFramePosition(
  existingCount: number,
  dims: { width: number; height: number }
): { x: number; y: number; shotNumber: string } {
  const nextNum = existingCount + 1;
  const col = (nextNum - 1) % 3;
  const row = Math.floor((nextNum - 1) / 3);
  return {
    shotNumber: String(nextNum),
    x: 40 + col * (dims.width + 48),
    y: 40 + row * (dims.height + 92),
  };
}

export function buildSvgFromShapes(list: DrawnShape[]): string {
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
}

export function computeAspectDots(aspectRatio: Project['aspect_ratio']): number {
  if (aspectRatio === '2.39:1') return 6;
  if (aspectRatio === '16:9') return 4;
  return 2;
}
