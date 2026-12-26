import type { StarterComponent } from './starter-svgs.js';

const S = '#1d1b18';
const svg = (inner: string, vb = '0 0 180 120'): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${inner}</svg>`;

const wheel = (cx: number, cy: number, r = 12): string =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#34302b" stroke="${S}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${Math.round(r * 0.42)}" fill="#f9f2e8" stroke="${S}" stroke-width="2"/>`;

export const VEHICLE_COMPONENTS: StarterComponent[] = [
  // ── Everyday Road ───────────────────────────────────────────────────────
  {
    id: 'builtin-veh-sedan',
    name: 'Sedan Car',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<path d="M18,74 L30,44 L108,44 L134,62 L162,66 L162,84 L18,84 Z" fill="#dfebf9" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M36,48 L68,48 L68,62 L29,62 Z" fill="#fffaf2" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>` +
        `<path d="M74,48 L104,48 L124,62 L74,62 Z" fill="#fffaf2" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>` +
        wheel(48, 85) +
        wheel(134, 85)
    ),
  },
  {
    id: 'builtin-veh-suv',
    name: 'SUV / Jeep',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<path d="M18,82 L18,40 L118,40 L132,60 L162,64 L162,82 Z" fill="#cfe3b2" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="28" y="47" width="32" height="16" rx="2" fill="#fffaf2" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="66" y="47" width="46" height="16" rx="2" fill="#fffaf2" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="10" y="54" width="8" height="18" rx="3" fill="#34302b" stroke="${S}" stroke-width="2"/>` +
        `<line x1="22" y1="35" x2="112" y2="35" stroke="${S}" stroke-width="3" stroke-linecap="round"/>` +
        wheel(46, 84, 14) +
        wheel(134, 84, 14)
    ),
  },
  {
    id: 'builtin-veh-hatchback',
    name: 'Hatchback',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<path d="M26,84 L28,46 L102,44 L126,64 L154,68 L154,84 Z" fill="#fcdcbd" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M36,51 L68,50 L68,64 L34,64 Z" fill="#fffaf2" stroke="${S}" stroke-width="2.2"/>` +
        `<path d="M74,50 L98,50 L116,64 L74,64 Z" fill="#fffaf2" stroke="${S}" stroke-width="2.2"/>` +
        wheel(50, 85, 11) +
        wheel(128, 85, 11)
    ),
  },
  {
    id: 'builtin-veh-convertible',
    name: 'Convertible',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<path d="M18,64 L96,64 L112,48 L120,50 L114,64 L162,68 L162,84 L18,84 Z" fill="#f9c6bd" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<circle cx="72" cy="52" r="8" fill="#fffaf2" stroke="${S}" stroke-width="2.5"/>` +
        `<path d="M62,64 Q72,56 82,64" fill="#e7ddf5" stroke="${S}" stroke-width="2"/>` +
        wheel(48, 85) +
        wheel(134, 85)
    ),
  },
  {
    id: 'builtin-veh-sportscar',
    name: 'Sports Car',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<path d="M14,82 L22,68 L48,64 L78,48 L122,48 L146,66 L168,70 L166,84 L14,84 Z" fill="#e5534b" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M64,62 L84,52 L118,52 L134,64 Z" fill="#fffaf2" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>` +
        `<polygon points="16,66 28,58 32,62 24,68" fill="#34302b" stroke="${S}" stroke-width="2"/>` +
        wheel(46, 85, 13) +
        wheel(136, 85, 13)
    ),
  },
  {
    id: 'builtin-veh-taxi',
    name: 'Taxi / Cab',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<rect x="74" y="34" width="26" height="10" rx="2" fill="#fffaf2" stroke="${S}" stroke-width="2.4"/>` +
        `<path d="M18,74 L30,44 L108,44 L134,62 L162,66 L162,84 L18,84 Z" fill="#f4c95d" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M36,48 L68,48 L68,62 L29,62 Z" fill="#fffaf2" stroke="${S}" stroke-width="2.2"/>` +
        `<path d="M74,48 L104,48 L124,62 L74,62 Z" fill="#fffaf2" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="52" y="68" width="12" height="6" fill="${S}"/><rect x="76" y="68" width="12" height="6" fill="${S}"/><rect x="100" y="68" width="12" height="6" fill="${S}"/>` +
        wheel(48, 85) +
        wheel(134, 85)
    ),
  },

  // ── Two-Wheelers & Light ────────────────────────────────────────────────
  {
    id: 'builtin-veh-bicycle',
    name: 'Bicycle',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<circle cx="48" cy="78" r="24" fill="none" stroke="${S}" stroke-width="4"/>` +
        `<circle cx="132" cy="78" r="24" fill="none" stroke="${S}" stroke-width="4"/>` +
        `<polyline points="48,78 78,44 122,44 132,78" fill="none" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>` +
        `<polyline points="48,78 90,78 122,44" fill="none" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>` +
        `<line x1="78" y1="44" x2="90" y2="78" stroke="${S}" stroke-width="4"/>` +
        `<line x1="68" y1="42" x2="86" y2="42" stroke="${S}" stroke-width="5" stroke-linecap="round"/>` +
        `<path d="M118,34 L132,34 Q138,34 138,40" fill="none" stroke="${S}" stroke-width="4" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-veh-motorcycle',
    name: 'Motorcycle',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      wheel(44, 82, 20) +
        wheel(136, 82, 20) +
        `<path d="M44,82 L68,54 L108,52 L136,82" fill="none" stroke="${S}" stroke-width="4.5" stroke-linejoin="round"/>` +
        `<path d="M62,56 Q88,42 114,50 L118,62 L72,68 Z" fill="#d0683a" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="M110,46 L124,38 L134,42" fill="none" stroke="${S}" stroke-width="4" stroke-linecap="round"/>` +
        `<rect x="52" y="72" width="38" height="8" rx="4" fill="#8b847a" stroke="${S}" stroke-width="2"/>`
    ),
  },
  {
    id: 'builtin-veh-scooter',
    name: 'Scooter / Vespa',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      wheel(48, 86, 13) +
        wheel(130, 86, 13) +
        `<path d="M32,80 Q34,54 68,54 L84,54 L86,78 L112,78 L118,40 L132,40 L136,78 L146,80 Z" fill="#cfe3b2" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="52" y="48" width="30" height="8" rx="4" fill="#34302b"/>` +
        `<line x1="112" y1="36" x2="128" y2="36" stroke="${S}" stroke-width="4" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-veh-skateboard',
    name: 'Skateboard',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<path d="M22,56 Q34,68 50,68 L130,68 Q146,68 158,56" fill="none" stroke="${S}" stroke-width="8" stroke-linecap="round"/>` +
        `<path d="M22,56 Q34,68 50,68 L130,68 Q146,68 158,56" fill="none" stroke="#e8834d" stroke-width="4" stroke-linecap="round"/>` +
        `<circle cx="56" cy="80" r="8" fill="#f9f2e8" stroke="${S}" stroke-width="3"/>` +
        `<circle cx="124" cy="80" r="8" fill="#f9f2e8" stroke="${S}" stroke-width="3"/>`
    ),
  },

  // ── Public & Heavy Road ─────────────────────────────────────────────────
  {
    id: 'builtin-veh-bus',
    name: 'City Bus',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<rect x="12" y="28" width="156" height="58" rx="8" fill="#dfebf9" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="20" y="38" width="26" height="22" rx="3" fill="#fffaf2" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="52" y="38" width="26" height="22" rx="3" fill="#fffaf2" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="84" y="38" width="26" height="22" rx="3" fill="#fffaf2" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="116" y="38" width="22" height="22" rx="3" fill="#fffaf2" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="144" y="38" width="16" height="44" rx="2" fill="#b8cde8" stroke="${S}" stroke-width="2.2"/>` +
        wheel(46, 88, 13) +
        wheel(134, 88, 13)
    ),
  },
  {
    id: 'builtin-veh-schoolbus',
    name: 'School Bus',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<path d="M14,84 L14,32 Q14,26 22,26 L128,26 L138,54 L164,58 L164,84 Z" fill="#f4c95d" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="24" y="36" width="20" height="18" rx="2" fill="#fffaf2" stroke="${S}" stroke-width="2"/>` +
        `<rect x="50" y="36" width="20" height="18" rx="2" fill="#fffaf2" stroke="${S}" stroke-width="2"/>` +
        `<rect x="76" y="36" width="20" height="18" rx="2" fill="#fffaf2" stroke="${S}" stroke-width="2"/>` +
        `<rect x="102" y="36" width="20" height="18" rx="2" fill="#fffaf2" stroke="${S}" stroke-width="2"/>` +
        `<line x1="16" y1="64" x2="136" y2="64" stroke="${S}" stroke-width="3"/>` +
        wheel(46, 86, 13) +
        wheel(136, 86, 13)
    ),
  },
  {
    id: 'builtin-veh-van',
    name: 'Delivery Van',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<path d="M18,84 L18,36 Q18,30 26,30 L118,30 L144,58 L162,64 L162,84 Z" fill="#f8f0e6" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M114,38 L138,60 L114,60 Z" fill="#dfebf9" stroke="${S}" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<line x1="18" y1="64" x2="110" y2="64" stroke="#d5b07a" stroke-width="4"/>` +
        wheel(48, 86, 13) +
        wheel(134, 86, 13)
    ),
  },
  {
    id: 'builtin-veh-pickup',
    name: 'Pickup Truck',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<path d="M14,84 L14,62 L82,62 L82,38 L126,38 L142,60 L166,64 L166,84 Z" fill="#e8834d" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M90,44 L122,44 L134,60 L90,60 Z" fill="#fffaf2" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>` +
        wheel(46, 86, 14) +
        wheel(136, 86, 14)
    ),
  },
  {
    id: 'builtin-veh-semi',
    name: 'Semi Truck',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<rect x="10" y="24" width="106" height="58" rx="4" fill="#ebe3f1" stroke="${S}" stroke-width="3.5"/>` +
        `<path d="M122,82 L122,42 L148,42 L162,62 L170,66 L170,82 Z" fill="#2f86ce" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M128,48 L144,48 L154,62 L128,62 Z" fill="#fffaf2" stroke="${S}" stroke-width="2"/>` +
        `<line x1="116" y1="74" x2="122" y2="74" stroke="${S}" stroke-width="5"/>` +
        wheel(34, 86, 11) +
        wheel(58, 86, 11) +
        wheel(100, 86, 11) +
        wheel(148, 86, 11)
    ),
  },
  {
    id: 'builtin-veh-dumptruck',
    name: 'Dump Truck',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<polygon points="14,34 106,34 98,74 22,74" fill="#f4b942" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M112,82 L112,44 L142,44 L160,64 L166,68 L166,82 Z" fill="#e8834d" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M118,50 L138,50 L150,64 L118,64 Z" fill="#fffaf2" stroke="${S}" stroke-width="2"/>` +
        `<rect x="18" y="74" width="144" height="8" fill="#34302b"/>` +
        wheel(42, 86, 13) +
        wheel(84, 86, 13) +
        wheel(142, 86, 13)
    ),
  },

  // ── Emergency & Utility ─────────────────────────────────────────────────
  {
    id: 'builtin-veh-police',
    name: 'Police Car',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<rect x="74" y="34" width="14" height="10" rx="2" fill="#e5534b" stroke="${S}" stroke-width="2"/>` +
        `<rect x="88" y="34" width="14" height="10" rx="2" fill="#2f86ce" stroke="${S}" stroke-width="2"/>` +
        `<path d="M18,74 L30,44 L108,44 L134,62 L162,66 L162,84 L18,84 Z" fill="#1d1b18" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="52" y="46" width="52" height="36" fill="#fffaf2"/>` +
        `<path d="M36,48 L68,48 L68,62 L29,62 Z" fill="#dfebf9" stroke="${S}" stroke-width="2.2"/>` +
        `<path d="M74,48 L104,48 L124,62 L74,62 Z" fill="#dfebf9" stroke="${S}" stroke-width="2.2"/>` +
        wheel(48, 85) +
        wheel(134, 85)
    ),
  },
  {
    id: 'builtin-veh-ambulance',
    name: 'Ambulance',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<rect x="128" y="28" width="14" height="10" rx="2" fill="#e5534b" stroke="${S}" stroke-width="2"/>` +
        `<path d="M16,84 L16,34 Q16,28 24,28 L116,28 L116,38 L144,38 L162,62 L162,84 Z" fill="#fffaf2" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="52" y="40" width="14" height="32" rx="2" fill="#e5534b"/>` +
        `<rect x="43" y="49" width="32" height="14" rx="2" fill="#e5534b"/>` +
        `<path d="M122,44 L142,44 L154,60 L122,60 Z" fill="#dfebf9" stroke="${S}" stroke-width="2"/>` +
        wheel(46, 86, 13) +
        wheel(134, 86, 13)
    ),
  },
  {
    id: 'builtin-veh-firetruck',
    name: 'Fire Truck',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<rect x="14" y="34" width="110" height="10" rx="2" fill="#d5b07a" stroke="${S}" stroke-width="2.5"/>` +
        `<path d="M14,84 L14,48 L120,48 L120,36 L154,36 L166,58 L166,84 Z" fill="#e5534b" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="126" y="44" width="24" height="18" rx="2" fill="#fffaf2" stroke="${S}" stroke-width="2"/>` +
        `<rect x="24" y="56" width="30" height="22" rx="2" fill="#c6bbac" stroke="${S}" stroke-width="2"/>` +
        `<rect x="64" y="56" width="30" height="22" rx="2" fill="#c6bbac" stroke="${S}" stroke-width="2"/>` +
        wheel(44, 86, 13) +
        wheel(140, 86, 13)
    ),
  },
  {
    id: 'builtin-veh-towtruck',
    name: 'Tow Truck',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<line x1="88" y1="68" x2="26" y2="28" stroke="${S}" stroke-width="6" stroke-linecap="round"/>` +
        `<line x1="26" y1="28" x2="26" y2="54" stroke="${S}" stroke-width="2.5"/>` +
        `<path d="M22,58 Q26,64 32,58" fill="none" stroke="${S}" stroke-width="2.5"/>` +
        `<path d="M16,84 L16,70 L102,70 L102,42 L136,42 L156,64 L164,68 L164,84 Z" fill="#f4b942" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M110,48 L132,48 L146,64 L110,64 Z" fill="#fffaf2" stroke="${S}" stroke-width="2"/>` +
        wheel(46, 86, 13) +
        wheel(138, 86, 13)
    ),
  },

  // ── Construction & Farm ─────────────────────────────────────────────────
  {
    id: 'builtin-veh-excavator',
    name: 'Excavator',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<rect x="26" y="78" width="84" height="22" rx="11" fill="#34302b" stroke="${S}" stroke-width="3"/>` +
        `<circle cx="40" cy="89" r="5" fill="#c6bbac"/><circle cx="68" cy="89" r="5" fill="#c6bbac"/><circle cx="96" cy="89" r="5" fill="#c6bbac"/>` +
        `<path d="M32,78 L32,44 L80,44 L92,62 L92,78 Z" fill="#f4b942" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="40" y="50" width="32" height="16" rx="2" fill="#fffaf2" stroke="${S}" stroke-width="2"/>` +
        `<polyline points="86,62 122,22 152,58" fill="none" stroke="${S}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<polyline points="86,62 122,22 152,58" fill="none" stroke="#f4b942" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M148,54 L164,62 L152,78 L140,70 Z" fill="#8b847a" stroke="${S}" stroke-width="2.5" stroke-linejoin="round"/>`
    ),
  },
  {
    id: 'builtin-veh-tractor',
    name: 'Tractor',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<rect x="38" y="34" width="44" height="36" rx="4" fill="#3fa456" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="46" y="40" width="28" height="18" rx="2" fill="#fffaf2" stroke="${S}" stroke-width="2"/>` +
        `<path d="M82,52 L140,52 L144,78 L82,78 Z" fill="#3fa456" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<line x1="126" y1="52" x2="126" y2="28" stroke="${S}" stroke-width="5" stroke-linecap="round"/>` +
        wheel(56, 78, 24) +
        wheel(132, 86, 13)
    ),
  },

  // ── Rail ────────────────────────────────────────────────────────────────
  {
    id: 'builtin-veh-train',
    name: 'Steam Locomotive',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<circle cx="132" cy="18" r="8" fill="#e6ddd0" stroke="${S}" stroke-width="2"/>` +
        `<circle cx="148" cy="12" r="10" fill="#e6ddd0" stroke="${S}" stroke-width="2"/>` +
        `<rect x="122" y="28" width="18" height="24" fill="#34302b" stroke="${S}" stroke-width="3"/>` +
        `<rect x="22" y="32" width="54" height="52" rx="4" fill="#e5534b" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="32" y="42" width="34" height="20" rx="2" fill="#fffaf2" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="76" y="48" width="76" height="36" rx="4" fill="#34302b" stroke="${S}" stroke-width="3.5"/>` +
        `<polygon points="152,66 170,84 152,84" fill="#d0683a" stroke="${S}" stroke-width="2.5"/>` +
        wheel(46, 86, 15) +
        wheel(90, 90, 11) +
        wheel(118, 90, 11) +
        wheel(144, 90, 11)
    ),
  },
  {
    id: 'builtin-veh-metro',
    name: 'Subway / Metro',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<line x1="8" y1="92" x2="172" y2="92" stroke="${S}" stroke-width="4" stroke-linecap="round"/>` +
        `<path d="M16,32 L144,32 Q166,32 166,64 L166,82 L16,82 Z" fill="#f8f0e6" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<line x1="16" y1="68" x2="165" y2="68" stroke="#2f86ce" stroke-width="6"/>` +
        `<rect x="26" y="42" width="24" height="20" rx="3" fill="#dfebf9" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="58" y="42" width="24" height="20" rx="3" fill="#dfebf9" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="90" y="42" width="24" height="20" rx="3" fill="#dfebf9" stroke="${S}" stroke-width="2.2"/>` +
        `<path d="M126,42 L144,42 Q156,42 156,62 L126,62 Z" fill="#dfebf9" stroke="${S}" stroke-width="2.2"/>` +
        wheel(44, 86, 7) +
        wheel(124, 86, 7)
    ),
  },

  // ── Air & Space ─────────────────────────────────────────────────────────
  {
    id: 'builtin-veh-airplane',
    name: 'Airplane',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<polygon points="20,56 36,24 52,24 44,56" fill="#2f86ce" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="M16,60 Q18,48 40,48 L138,48 Q166,50 168,62 Q166,72 138,72 L30,72 Q16,70 16,60 Z" fill="#fffaf2" stroke="${S}" stroke-width="3.5"/>` +
        `<polygon points="72,66 108,66 90,94 62,94" fill="#dfebf9" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>` +
        `<circle cx="64" cy="58" r="3" fill="#2f86ce"/><circle cx="78" cy="58" r="3" fill="#2f86ce"/><circle cx="92" cy="58" r="3" fill="#2f86ce"/><circle cx="106" cy="58" r="3" fill="#2f86ce"/><circle cx="120" cy="58" r="3" fill="#2f86ce"/>` +
        `<path d="M136,52 L152,52 L160,60 L136,60 Z" fill="#dfebf9" stroke="${S}" stroke-width="2"/>`
    ),
  },
  {
    id: 'builtin-veh-helicopter',
    name: 'Helicopter',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<line x1="48" y1="24" x2="152" y2="24" stroke="${S}" stroke-width="5" stroke-linecap="round"/>` +
        `<line x1="100" y1="24" x2="100" y2="42" stroke="${S}" stroke-width="4"/>` +
        `<line x1="22" y1="54" x2="68" y2="58" stroke="${S}" stroke-width="8" stroke-linecap="round"/>` +
        `<line x1="22" y1="42" x2="22" y2="68" stroke="${S}" stroke-width="4" stroke-linecap="round"/>` +
        `<ellipse cx="106" cy="60" rx="40" ry="22" fill="#e8834d" stroke="${S}" stroke-width="3.5"/>` +
        `<path d="M108,42 Q142,44 142,60 L108,60 Z" fill="#dfebf9" stroke="${S}" stroke-width="2.4"/>` +
        `<line x1="88" y1="80" x2="84" y2="94" stroke="${S}" stroke-width="3.5"/>` +
        `<line x1="124" y1="80" x2="128" y2="94" stroke="${S}" stroke-width="3.5"/>` +
        `<line x1="72" y1="94" x2="144" y2="94" stroke="${S}" stroke-width="4" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-veh-balloon',
    name: 'Hot Air Balloon',
    category: 'Vehicles',
    viewBox: '0 0 120 150',
    svgContent: svg(
      `<path d="M60,12 C24,12 16,42 26,68 Q36,88 46,96 L74,96 Q84,88 94,68 C104,42 96,12 60,12 Z" fill="#fcdcbd" stroke="${S}" stroke-width="3.5"/>` +
        `<path d="M60,12 C42,12 38,44 46,96 L74,96 C82,44 78,12 60,12 Z" fill="#e5534b" stroke="${S}" stroke-width="2.5"/>` +
        `<line x1="48" y1="96" x2="50" y2="112" stroke="${S}" stroke-width="2.2"/>` +
        `<line x1="72" y1="96" x2="70" y2="112" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="46" y="112" width="28" height="22" rx="4" fill="#d5b07a" stroke="${S}" stroke-width="3"/>`,
      '0 0 120 150'
    ),
  },
  {
    id: 'builtin-veh-rocket',
    name: 'Rocket Ship',
    category: 'Vehicles',
    viewBox: '0 0 120 150',
    svgContent: svg(
      `<path d="M52,118 Q60,144 68,118" fill="#f4b942" stroke="#e5534b" stroke-width="3"/>` +
        `<polygon points="40,94 24,116 42,110" fill="#e5534b" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>` +
        `<polygon points="80,94 96,116 78,110" fill="#e5534b" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="M60,14 C40,38 38,76 42,114 L78,114 C82,76 80,38 60,14 Z" fill="#fffaf2" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M46,38 Q60,26 74,38 L60,14 Z" fill="#e5534b" stroke="${S}" stroke-width="2.5"/>` +
        `<circle cx="60" cy="64" r="11" fill="#dfebf9" stroke="${S}" stroke-width="3"/>`,
      '0 0 120 150'
    ),
  },

  // ── Water ───────────────────────────────────────────────────────────────
  {
    id: 'builtin-veh-sailboat',
    name: 'Sailboat',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<line x1="88" y1="16" x2="88" y2="74" stroke="${S}" stroke-width="4" stroke-linecap="round"/>` +
        `<polygon points="88,18 88,68 40,68" fill="#fffaf2" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>` +
        `<polygon points="92,24 92,68 134,68" fill="#fcdcbd" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="M24,74 L156,74 L138,98 L42,98 Z" fill="#d0683a" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M14,102 Q34,94 54,102 T94,102 T134,102 T170,102" fill="none" stroke="#2f86ce" stroke-width="3.5" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-veh-speedboat',
    name: 'Speedboat',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<polygon points="74,58 104,42 128,58" fill="#dfebf9" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="M22,64 L162,58 L138,84 L32,84 Z" fill="#e5534b" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<line x1="36" y1="72" x2="146" y2="68" stroke="#fffaf2" stroke-width="4"/>` +
        `<path d="M14,92 Q34,84 54,92 T94,92 T134,92 T170,92" fill="none" stroke="#2f86ce" stroke-width="3.5" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-veh-cargoship',
    name: 'Cargo Ship',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<rect x="28" y="28" width="26" height="40" fill="#fffaf2" stroke="${S}" stroke-width="3"/>` +
        `<rect x="34" y="16" width="12" height="12" fill="#e5534b" stroke="${S}" stroke-width="2.5"/>` +
        `<rect x="64" y="50" width="26" height="18" fill="#2f86ce" stroke="${S}" stroke-width="2.5"/>` +
        `<rect x="92" y="50" width="26" height="18" fill="#e8834d" stroke="${S}" stroke-width="2.5"/>` +
        `<rect x="64" y="34" width="26" height="16" fill="#3fa456" stroke="${S}" stroke-width="2.5"/>` +
        `<path d="M16,68 L166,68 L148,94 L28,94 Z" fill="#34302b" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M12,98 Q32,91 52,98 T92,98 T132,98 T172,98" fill="none" stroke="#2f86ce" stroke-width="3.5" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-veh-submarine',
    name: 'Submarine',
    category: 'Vehicles',
    viewBox: '0 0 180 120',
    svgContent: svg(
      `<path d="M98,22 L98,42" stroke="${S}" stroke-width="4" stroke-linecap="round"/>` +
        `<line x1="98" y1="22" x2="112" y2="22" stroke="${S}" stroke-width="4" stroke-linecap="round"/>` +
        `<path d="M74,56 L78,38 L108,38 L114,56 Z" fill="#f4b942" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<ellipse cx="94" cy="74" rx="64" ry="22" fill="#f4b942" stroke="${S}" stroke-width="3.5"/>` +
        `<polygon points="24,62 12,56 12,92 24,86" fill="#d0683a" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>` +
        `<circle cx="66" cy="74" r="6" fill="#dfebf9" stroke="${S}" stroke-width="2.5"/>` +
        `<circle cx="94" cy="74" r="6" fill="#dfebf9" stroke="${S}" stroke-width="2.5"/>` +
        `<circle cx="122" cy="74" r="6" fill="#dfebf9" stroke="${S}" stroke-width="2.5"/>`
    ),
  },
];
