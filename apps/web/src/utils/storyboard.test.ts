import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildSvgFromShapes,
  clampElementPosition,
  computeAspectDots,
  filterComponents,
  formatTotalDuration,
  getFrameDimensions,
  nextFramePosition,
  type DrawnShape,
} from './storyboard.ts';
import type { SvgComponent } from '../types.ts';

const SAMPLE_COMPONENTS: SvgComponent[] = [
  {
    id: '1',
    name: 'Stickman (Idle)',
    category: 'Characters',
    svg_content: '<svg></svg>',
    view_box: '0 0 100 160',
    is_builtin: 1,
  },
  {
    id: '2',
    name: 'Sedan Car',
    category: 'Props',
    svg_content: '<svg></svg>',
    view_box: '0 0 180 100',
    is_builtin: 1,
  },
  {
    id: '3',
    name: 'Cinema Camera',
    category: 'Camera/FX',
    svg_content: '<svg></svg>',
    view_box: '0 0 120 120',
    is_builtin: 1,
  },
  {
    id: '4',
    name: 'Tree / Exterior',
    category: 'Environments',
    svg_content: '<svg></svg>',
    view_box: '0 0 120 150',
    is_builtin: 1,
  },
];

describe('Storyboard Frontend Utilities', () => {
  it('returns correct frame dimensions for all supported aspect ratios', () => {
    assert.deepEqual(getFrameDimensions('16:9'), { width: 420, height: 236 });
    assert.deepEqual(getFrameDimensions('2.39:1'), { width: 480, height: 200 });
    assert.deepEqual(getFrameDimensions('9:16'), { width: 225, height: 400 });
  });

  it('filters SVG components by category and case-insensitive search term', () => {
    assert.equal(filterComponents(SAMPLE_COMPONENTS, '', 'All').length, 4);
    assert.deepEqual(
      filterComponents(SAMPLE_COMPONENTS, '', 'Props').map((c) => c.id),
      ['2']
    );
    assert.deepEqual(
      filterComponents(SAMPLE_COMPONENTS, 'camera', 'All').map((c) => c.id),
      ['3']
    );
    assert.deepEqual(
      filterComponents(SAMPLE_COMPONENTS, 'stick', 'Characters').map((c) => c.id),
      ['1']
    );
    assert.equal(filterComponents(SAMPLE_COMPONENTS, 'stick', 'Props').length, 0);
  });

  it('matches component category text during search', () => {
    assert.deepEqual(
      filterComponents(SAMPLE_COMPONENTS, 'environment', 'All').map((c) => c.id),
      ['4']
    );
  });

  it('formats total animatic duration in seconds and minutes', () => {
    assert.equal(formatTotalDuration([]), '0s');
    assert.equal(formatTotalDuration([{ durationSec: 2.5 }, { durationSec: 3 }]), '5.5s');
    assert.equal(formatTotalDuration([{ durationSec: 60 }, { durationSec: 5 }]), '1m 05s');
    assert.equal(formatTotalDuration([{ durationSec: 125 }]), '2m 05s');
  });

  it('ignores invalid or negative frame durations safely', () => {
    assert.equal(formatTotalDuration([{ durationSec: -4 }, { durationSec: Number.NaN }, { durationSec: 3 }]), '3s');
  });

  it('clamps element drop coordinates inside storyboard frame bounds', () => {
    assert.deepEqual(clampElementPosition(-25, -10, 420, 236, 70), { x: 0, y: 0 });
    assert.deepEqual(clampElementPosition(999, 999, 420, 236, 70), { x: 350, y: 166 });
    assert.deepEqual(clampElementPosition(120.6, 80.2, 420, 236, 70), { x: 121, y: 80 });
  });

  it('handles frames smaller than the default element size without negative coords', () => {
    assert.deepEqual(clampElementPosition(10, 10, 40, 40, 70), { x: 0, y: 0 });
  });

  it('computes 3-column grid positions and shot numbers for added frames', () => {
    const dims = { width: 420, height: 236 };
    assert.deepEqual(nextFramePosition(0, dims), { shotNumber: '1', x: 40, y: 40 });
    assert.deepEqual(nextFramePosition(1, dims), { shotNumber: '2', x: 508, y: 40 });
    assert.deepEqual(nextFramePosition(2, dims), { shotNumber: '3', x: 976, y: 40 });
    assert.deepEqual(nextFramePosition(3, dims), { shotNumber: '4', x: 40, y: 368 });
  });

  it('builds valid SVG markup from drawn line, circle, and rect primitives', () => {
    const shapes: DrawnShape[] = [
      { id: 'l1', kind: 'line', x1: 10.4, y1: 20.6, x2: 50, y2: 60, stroke: '#1d1b18', fill: 'none', strokeWidth: 4 },
      { id: 'c1', kind: 'circle', x1: 60, y1: 30, x2: 62, y2: 30, stroke: '#e5534b', fill: 'none', strokeWidth: 3 },
      { id: 'r1', kind: 'rect', x1: 80, y1: 90, x2: 40, y2: 50, stroke: '#2f86ce', fill: 'none', strokeWidth: 2 },
    ];
    const svg = buildSvgFromShapes(shapes);
    assert.ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160">'));
    assert.ok(svg.includes('<line x1="10" y1="21" x2="50" y2="60" stroke="#1d1b18" stroke-width="4" stroke-linecap="round"/>'));
    assert.ok(svg.includes('<circle cx="60" cy="30" r="4" fill="none" stroke="#e5534b" stroke-width="3"/>'));
    assert.ok(svg.includes('<rect x="40" y="50" width="40" height="40" fill="none" stroke="#2f86ce" stroke-width="2"/>'));
    assert.ok(svg.endsWith('</svg>'));
  });

  it('maps aspect ratios to progressive blueprint dot counts', () => {
    assert.equal(computeAspectDots('9:16'), 2);
    assert.equal(computeAspectDots('16:9'), 4);
    assert.equal(computeAspectDots('2.39:1'), 6);
  });
});
