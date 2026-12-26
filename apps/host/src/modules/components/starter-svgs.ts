import { BUILDING_COMPONENTS } from './buildings.js';
import { FACE_EXPRESSION_COMPONENTS } from './face-expressions.js';
import { VEHICLE_COMPONENTS } from './vehicles.js';

export interface StarterComponent {
  id: string;
  name: string;
  category: 'Characters' | 'Expressions' | 'Vehicles' | 'Buildings' | 'Props' | 'Camera/FX' | 'Environments';
  viewBox: string;
  svgContent: string;
}

export const STARTER_COMPONENTS: StarterComponent[] = [
  {
    id: 'builtin-stickman-idle',
    name: 'Stickman (Idle)',
    category: 'Characters',
    viewBox: '0 0 100 160',
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 160"><circle cx="50" cy="24" r="14" fill="none" stroke="#1e293b" stroke-width="4"/><line x1="50" y1="38" x2="50" y2="95" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/><line x1="50" y1="52" x2="22" y2="82" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/><line x1="50" y1="52" x2="78" y2="82" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/><line x1="50" y1="95" x2="30" y2="145" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/><line x1="50" y1="95" x2="70" y2="145" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'builtin-stickman-run',
    name: 'Stickman (Running)',
    category: 'Characters',
    viewBox: '0 0 120 160',
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160"><circle cx="68" cy="24" r="14" fill="none" stroke="#1e293b" stroke-width="4"/><line x1="65" y1="38" x2="52" y2="92" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/><polyline points="60,50 86,62 96,46" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><polyline points="60,50 36,64 24,80" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><polyline points="52,92 80,115 96,142" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><polyline points="52,92 32,120 16,138" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    id: 'builtin-camera-tripod',
    name: 'Cinema Camera',
    category: 'Camera/FX',
    viewBox: '0 0 120 120',
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect x="26" y="34" width="52" height="32" rx="4" fill="#334155"/><polygon points="78,42 102,32 102,68 78,58" fill="#475569"/><circle cx="38" cy="24" r="10" fill="#1e293b"/><circle cx="60" cy="24" r="10" fill="#1e293b"/><line x1="52" y1="66" x2="30" y2="112" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/><line x1="52" y1="66" x2="52" y2="112" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/><line x1="52" y1="66" x2="74" y2="112" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'builtin-pan-arrow',
    name: 'Camera Pan Arrow',
    category: 'Camera/FX',
    viewBox: '0 0 140 60',
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 60"><line x1="12" y1="30" x2="116" y2="30" stroke="#ef4444" stroke-width="5" stroke-linecap="round"/><polygon points="112,16 134,30 112,44" fill="#ef4444"/></svg>`,
  },
  {
    id: 'builtin-car',
    name: 'Sedan Car',
    category: 'Props',
    viewBox: '0 0 180 100',
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 100"><path d="M22,64 L36,36 L112,36 L138,54 L162,58 L162,74 L22,74 Z" fill="none" stroke="#1e293b" stroke-width="4" stroke-linejoin="round"/><circle cx="48" cy="76" r="12" fill="#fff" stroke="#1e293b" stroke-width="4"/><circle cx="136" cy="76" r="12" fill="#fff" stroke="#1e293b" stroke-width="4"/></svg>`,
  },
  {
    id: 'builtin-tree',
    name: 'Tree / Exterior',
    category: 'Environments',
    viewBox: '0 0 120 150',
    svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150"><rect x="52" y="92" width="16" height="48" fill="#78350f"/><circle cx="60" cy="60" r="36" fill="none" stroke="#15803d" stroke-width="4"/><circle cx="42" cy="70" r="22" fill="none" stroke="#15803d" stroke-width="4"/><circle cx="78" cy="70" r="22" fill="none" stroke="#15803d" stroke-width="4"/></svg>`,
  },
  ...FACE_EXPRESSION_COMPONENTS,
  ...VEHICLE_COMPONENTS,
  ...BUILDING_COMPONENTS,
];
