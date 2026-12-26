import type { StarterComponent } from './starter-svgs.js';

const S = '#1d1b18';
const svg = (inner: string, vb = '0 0 160 150'): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${inner}</svg>`;
const ground = `<line x1="12" y1="134" x2="148" y2="134" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/>`;

export const BUILDING_COMPONENTS: StarterComponent[] = [
  // ── Residential ─────────────────────────────────────────────────────────
  {
    id: 'builtin-bld-cottage',
    name: 'Cottage House',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<rect x="104" y="34" width="16" height="32" fill="#c6bbac" stroke="${S}" stroke-width="3"/>` +
        `<polygon points="20,76 80,26 140,76" fill="#d0683a" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="34" y="76" width="92" height="58" fill="#fffaf2" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="68" y="96" width="24" height="38" rx="2" fill="#d5b07a" stroke="${S}" stroke-width="2.8"/>` +
        `<rect x="44" y="88" width="16" height="16" fill="#dfebf9" stroke="${S}" stroke-width="2.4"/>` +
        `<rect x="100" y="88" width="16" height="16" fill="#dfebf9" stroke="${S}" stroke-width="2.4"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-suburban',
    name: 'Suburban Home',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<polygon points="18,68 62,32 106,68" fill="#64728a" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="26" y="68" width="72" height="66" fill="#f8f0e6" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="98" y="84" width="44" height="50" fill="#e6ddd0" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="106" y="100" width="28" height="34" fill="#fffaf2" stroke="${S}" stroke-width="2.4"/>` +
        `<line x1="106" y1="112" x2="134" y2="112" stroke="${S}" stroke-width="2"/>` +
        `<line x1="106" y1="123" x2="134" y2="123" stroke="${S}" stroke-width="2"/>` +
        `<rect x="52" y="102" width="20" height="32" fill="#d5b07a" stroke="${S}" stroke-width="2.6"/>` +
        `<rect x="38" y="76" width="18" height="16" fill="#dfebf9" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="68" y="76" width="18" height="16" fill="#dfebf9" stroke="${S}" stroke-width="2.2"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-apartment',
    name: 'Apartment Block',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<rect x="32" y="20" width="96" height="114" fill="#fcdcbd" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="28" y="14" width="104" height="10" rx="2" fill="#d0683a" stroke="${S}" stroke-width="3"/>` +
        [34, 58, 82].map((y) =>
          [44, 70, 96].map((x) => `<rect x="${x}" y="${y}" width="16" height="14" fill="#dfebf9" stroke="${S}" stroke-width="2"/>`).join('')
        ).join('') +
        `<rect x="68" y="108" width="24" height="26" fill="#d5b07a" stroke="${S}" stroke-width="2.6"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-cabin',
    name: 'Log Cabin',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<polygon points="16,78 80,34 144,78" fill="#78350f" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="32" y="78" width="96" height="56" fill="#d5b07a" stroke="${S}" stroke-width="3.5"/>` +
        `<line x1="32" y1="92" x2="128" y2="92" stroke="${S}" stroke-width="2"/>` +
        `<line x1="32" y1="106" x2="128" y2="106" stroke="${S}" stroke-width="2"/>` +
        `<line x1="32" y1="120" x2="128" y2="120" stroke="${S}" stroke-width="2"/>` +
        `<rect x="68" y="96" width="24" height="38" fill="#78350f" stroke="${S}" stroke-width="2.6"/>` +
        `<rect x="42" y="88" width="16" height="16" fill="#f4c95d" stroke="${S}" stroke-width="2.2"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-tent',
    name: 'Camping Tent',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<polygon points="20,134 80,46 140,134" fill="#cfe3b2" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<polygon points="62,134 80,82 98,134" fill="#34302b" stroke="${S}" stroke-width="2.6" stroke-linejoin="round"/>` +
        `<line x1="80" y1="46" x2="80" y2="82" stroke="${S}" stroke-width="2.8"/>` +
        ground
    ),
  },

  // ── Urban & Commercial ──────────────────────────────────────────────────
  {
    id: 'builtin-bld-skyscraper',
    name: 'Skyscraper',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<line x1="80" y1="6" x2="80" y2="22" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/>` +
        `<rect x="52" y="22" width="56" height="112" fill="#dfebf9" stroke="${S}" stroke-width="3.5"/>` +
        [32, 48, 64, 80, 96, 112].map((y) =>
          [60, 84].map((x) => `<rect x="${x}" y="${y}" width="16" height="10" fill="#fffaf2" stroke="${S}" stroke-width="1.8"/>`).join('')
        ).join('') +
        ground
    ),
  },
  {
    id: 'builtin-bld-office',
    name: 'Office Tower',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<rect x="26" y="48" width="44" height="86" fill="#ebe3f1" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="70" y="26" width="64" height="108" fill="#dfebf9" stroke="${S}" stroke-width="3.5"/>` +
        [38, 56, 74, 92].map((y) => `<line x1="70" y1="${y}" x2="134" y2="${y}" stroke="${S}" stroke-width="2"/>`).join('') +
        [64, 82, 100].map((y) => `<line x1="26" y1="${y}" x2="70" y2="${y}" stroke="${S}" stroke-width="2"/>`).join('') +
        `<rect x="90" y="108" width="24" height="26" fill="#34302b" stroke="${S}" stroke-width="2.2"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-cafe',
    name: 'Coffee Shop',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<rect x="26" y="46" width="108" height="88" fill="#fffaf2" stroke="${S}" stroke-width="3.5"/>` +
        `<path d="M18,52 L142,52 L134,72 L26,72 Z" fill="#e5534b" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>` +
        `<rect x="44" y="52" width="18" height="20" fill="#fffaf2" stroke="${S}" stroke-width="2"/>` +
        `<rect x="80" y="52" width="18" height="20" fill="#fffaf2" stroke="${S}" stroke-width="2"/>` +
        `<rect x="114" y="52" width="16" height="20" fill="#fffaf2" stroke="${S}" stroke-width="2"/>` +
        `<rect x="38" y="84" width="44" height="30" rx="2" fill="#dfebf9" stroke="${S}" stroke-width="2.6"/>` +
        `<rect x="96" y="88" width="26" height="46" fill="#d5b07a" stroke="${S}" stroke-width="2.6"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-storefront',
    name: 'Retail Storefront',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<rect x="22" y="42" width="116" height="92" fill="#f8f0e6" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="30" y="28" width="100" height="22" rx="4" fill="#cfe3b2" stroke="${S}" stroke-width="3"/>` +
        `<line x1="48" y1="39" x2="112" y2="39" stroke="${S}" stroke-width="3" stroke-linecap="round"/>` +
        `<rect x="34" y="66" width="52" height="46" fill="#dfebf9" stroke="${S}" stroke-width="2.8"/>` +
        `<rect x="96" y="76" width="30" height="58" fill="#d5b07a" stroke="${S}" stroke-width="2.8"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-mall',
    name: 'Shopping Mall',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<path d="M16,66 Q80,32 144,66 Z" fill="#dfebf9" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="16" y="66" width="128" height="68" fill="#f8f0e6" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="58" y="88" width="44" height="46" fill="#dfebf9" stroke="${S}" stroke-width="3"/>` +
        `<line x1="80" y1="88" x2="80" y2="134" stroke="${S}" stroke-width="2.6"/>` +
        `<rect x="26" y="80" width="22" height="24" fill="#fcdcbd" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="112" y="80" width="22" height="24" fill="#fcdcbd" stroke="${S}" stroke-width="2.2"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-hotel',
    name: 'Hotel',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<rect x="34" y="20" width="92" height="114" fill="#e7ddf5" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="52" y="8" width="56" height="16" rx="3" fill="#f4b942" stroke="${S}" stroke-width="2.6"/>` +
        [34, 56, 78].map((y) =>
          [46, 72, 98].map((x) => `<rect x="${x}" y="${y}" width="14" height="14" fill="#fffaf2" stroke="${S}" stroke-width="2"/>`).join('')
        ).join('') +
        `<path d="M54,104 L106,104 L112,114 L48,114 Z" fill="#e5534b" stroke="${S}" stroke-width="2.6"/>` +
        `<rect x="66" y="114" width="28" height="20" fill="#dfebf9" stroke="${S}" stroke-width="2.4"/>` +
        ground
    ),
  },

  // ── Civic & Services ────────────────────────────────────────────────────
  {
    id: 'builtin-bld-hospital',
    name: 'Hospital',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<rect x="24" y="34" width="112" height="100" fill="#fffaf2" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="60" y="14" width="40" height="32" rx="4" fill="#fffaf2" stroke="${S}" stroke-width="3"/>` +
        `<rect x="75" y="20" width="10" height="20" rx="1" fill="#e5534b"/>` +
        `<rect x="70" y="25" width="20" height="10" rx="1" fill="#e5534b"/>` +
        [56, 78].map((y) =>
          [38, 68, 98].map((x) => `<rect x="${x}" y="${y}" width="22" height="14" fill="#dfebf9" stroke="${S}" stroke-width="2"/>`).join('')
        ).join('') +
        `<rect x="62" y="102" width="36" height="32" fill="#dfebf9" stroke="${S}" stroke-width="2.8"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-school',
    name: 'School',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<line x1="80" y1="8" x2="80" y2="32" stroke="${S}" stroke-width="3"/>` +
        `<polygon points="80,10 104,17 80,24" fill="#e5534b" stroke="${S}" stroke-width="2"/>` +
        `<polygon points="48,54 80,28 112,54" fill="#d0683a" stroke="${S}" stroke-width="3.2" stroke-linejoin="round"/>` +
        `<rect x="20" y="64" width="120" height="70" fill="#fcdcbd" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="52" y="54" width="56" height="80" fill="#f8f0e6" stroke="${S}" stroke-width="3.2"/>` +
        `<circle cx="80" cy="72" r="9" fill="#fffaf2" stroke="${S}" stroke-width="2.4"/>` +
        `<rect x="68" y="100" width="24" height="34" fill="#d5b07a" stroke="${S}" stroke-width="2.6"/>` +
        `<rect x="30" y="80" width="14" height="20" fill="#dfebf9" stroke="${S}" stroke-width="2"/>` +
        `<rect x="116" y="80" width="14" height="20" fill="#dfebf9" stroke="${S}" stroke-width="2"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-police',
    name: 'Police Station',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<rect x="24" y="42" width="112" height="92" fill="#dfebf9" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="20" y="34" width="120" height="12" rx="2" fill="#2f86ce" stroke="${S}" stroke-width="3"/>` +
        `<polygon points="80,52 94,58 90,74 80,82 70,74 66,58" fill="#f4b942" stroke="${S}" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<rect x="64" y="96" width="32" height="38" fill="#34302b" stroke="${S}" stroke-width="2.6"/>` +
        `<rect x="34" y="64" width="20" height="20" fill="#fffaf2" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="106" y="64" width="20" height="20" fill="#fffaf2" stroke="${S}" stroke-width="2.2"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-firestation',
    name: 'Fire Station',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<rect x="20" y="42" width="120" height="92" fill="#f9c6bd" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="16" y="32" width="128" height="14" rx="2" fill="#e5534b" stroke="${S}" stroke-width="3"/>` +
        `<rect x="32" y="82" width="42" height="52" rx="3" fill="#fffaf2" stroke="${S}" stroke-width="3"/>` +
        `<rect x="86" y="82" width="42" height="52" rx="3" fill="#fffaf2" stroke="${S}" stroke-width="3"/>` +
        `<line x1="32" y1="98" x2="74" y2="98" stroke="${S}" stroke-width="2"/>` +
        `<line x1="86" y1="98" x2="128" y2="98" stroke="${S}" stroke-width="2"/>` +
        `<circle cx="80" cy="60" r="10" fill="#f4b942" stroke="${S}" stroke-width="2.4"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-museum',
    name: 'Museum / Library',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<polygon points="16,58 80,22 144,58" fill="#e6ddd0" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="24" y="58" width="112" height="10" fill="#c6bbac" stroke="${S}" stroke-width="2.8"/>` +
        `<rect x="30" y="68" width="16" height="54" fill="#fffaf2" stroke="${S}" stroke-width="2.8"/>` +
        `<rect x="58" y="68" width="16" height="54" fill="#fffaf2" stroke="${S}" stroke-width="2.8"/>` +
        `<rect x="86" y="68" width="16" height="54" fill="#fffaf2" stroke="${S}" stroke-width="2.8"/>` +
        `<rect x="114" y="68" width="16" height="54" fill="#fffaf2" stroke="${S}" stroke-width="2.8"/>` +
        `<rect x="18" y="122" width="124" height="12" fill="#c6bbac" stroke="${S}" stroke-width="3"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-bank',
    name: 'Bank',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<polygon points="20,56 80,24 140,56" fill="#cfe3b2" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<circle cx="80" cy="43" r="8" fill="#f4b942" stroke="${S}" stroke-width="2"/>` +
        `<rect x="28" y="56" width="104" height="78" fill="#f8f0e6" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="38" y="68" width="16" height="66" fill="#fffaf2" stroke="${S}" stroke-width="2.4"/>` +
        `<rect x="106" y="68" width="16" height="66" fill="#fffaf2" stroke="${S}" stroke-width="2.4"/>` +
        `<rect x="66" y="92" width="28" height="42" fill="#34302b" stroke="${S}" stroke-width="2.6"/>` +
        ground
    ),
  },

  // ── Industrial & Infrastructure ─────────────────────────────────────────
  {
    id: 'builtin-bld-warehouse',
    name: 'Warehouse',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<polygon points="14,68 80,38 146,68" fill="#64728a" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="20" y="68" width="120" height="66" fill="#e6ddd0" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="38" y="88" width="44" height="46" fill="#c6bbac" stroke="${S}" stroke-width="3"/>` +
        `<line x1="38" y1="100" x2="82" y2="100" stroke="${S}" stroke-width="2"/>` +
        `<line x1="38" y1="112" x2="82" y2="112" stroke="${S}" stroke-width="2"/>` +
        `<line x1="38" y1="124" x2="82" y2="124" stroke="${S}" stroke-width="2"/>` +
        `<rect x="96" y="98" width="24" height="36" fill="#d5b07a" stroke="${S}" stroke-width="2.6"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-factory',
    name: 'Factory',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<circle cx="122" cy="18" r="8" fill="#e6ddd0" stroke="${S}" stroke-width="2"/>` +
        `<circle cx="136" cy="12" r="9" fill="#e6ddd0" stroke="${S}" stroke-width="2"/>` +
        `<rect x="112" y="28" width="20" height="58" fill="#8b847a" stroke="${S}" stroke-width="3"/>` +
        `<polygon points="20,134 20,64 56,82 56,64 92,82 92,64 140,86 140,134" fill="#c6bbac" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="34" y="100" width="22" height="16" fill="#f4b942" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="70" y="100" width="22" height="16" fill="#f4b942" stroke="${S}" stroke-width="2.2"/>` +
        `<rect x="106" y="100" width="22" height="16" fill="#f4b942" stroke="${S}" stroke-width="2.2"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-gasstation',
    name: 'Gas Station',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<rect x="18" y="42" width="124" height="18" rx="4" fill="#e5534b" stroke="${S}" stroke-width="3.2"/>` +
        `<rect x="38" y="60" width="12" height="74" fill="#c6bbac" stroke="${S}" stroke-width="2.8"/>` +
        `<rect x="110" y="60" width="12" height="74" fill="#c6bbac" stroke="${S}" stroke-width="2.8"/>` +
        `<rect x="64" y="88" width="32" height="46" rx="4" fill="#fffaf2" stroke="${S}" stroke-width="3"/>` +
        `<rect x="70" y="96" width="20" height="12" fill="#dfebf9" stroke="${S}" stroke-width="2"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-controltower',
    name: 'Control Tower',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<line x1="80" y1="8" x2="80" y2="24" stroke="${S}" stroke-width="3"/>` +
        `<polygon points="44,30 116,30 104,62 56,62" fill="#dfebf9" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="38" y="24" width="84" height="10" rx="2" fill="#64728a" stroke="${S}" stroke-width="3"/>` +
        `<polygon points="62,62 98,62 104,134 56,134" fill="#f8f0e6" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<line x1="66" y1="30" x2="70" y2="62" stroke="${S}" stroke-width="2"/>` +
        `<line x1="94" y1="30" x2="90" y2="62" stroke="${S}" stroke-width="2"/>` +
        ground
    ),
  },

  // ── Rural, Historic & Landmarks ─────────────────────────────────────────
  {
    id: 'builtin-bld-barn',
    name: 'Red Barn',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<polygon points="22,74 44,34 80,22 116,34 138,74" fill="#8f2a22" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<rect x="28" y="74" width="104" height="60" fill="#e5534b" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="52" y="88" width="56" height="46" fill="#fffaf2" stroke="${S}" stroke-width="3"/>` +
        `<line x1="52" y1="88" x2="108" y2="134" stroke="${S}" stroke-width="3"/>` +
        `<line x1="108" y1="88" x2="52" y2="134" stroke="${S}" stroke-width="3"/>` +
        `<rect x="68" y="46" width="24" height="20" fill="#34302b" stroke="${S}" stroke-width="2.4"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-lighthouse',
    name: 'Lighthouse',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<polygon points="80,28 148,14 148,46" fill="#f4b942" opacity="0.45"/>` +
        `<polygon points="64,34 80,14 96,34" fill="#e5534b" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>` +
        `<rect x="66" y="34" width="28" height="20" fill="#f4b942" stroke="${S}" stroke-width="3"/>` +
        `<polygon points="64,54 96,54 110,134 50,134" fill="#fffaf2" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<polygon points="60,76 100,76 103,96 57,96" fill="#e5534b"/>` +
        `<polygon points="54,114 106,114 109,134 51,134" fill="#e5534b"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-windmill',
    name: 'Windmill',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<polygon points="54,134 66,46 94,46 106,134" fill="#f8f0e6" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M62,46 Q80,26 98,46 Z" fill="#d0683a" stroke="${S}" stroke-width="3"/>` +
        `<line x1="34" y1="22" x2="126" y2="96" stroke="${S}" stroke-width="4" stroke-linecap="round"/>` +
        `<line x1="126" y1="22" x2="34" y2="96" stroke="${S}" stroke-width="4" stroke-linecap="round"/>` +
        `<polygon points="34,22 46,16 62,32 50,40" fill="#fcdcbd" stroke="${S}" stroke-width="2"/>` +
        `<polygon points="126,96 114,102 98,86 110,78" fill="#fcdcbd" stroke="${S}" stroke-width="2"/>` +
        `<polygon points="126,22 132,34 116,50 108,38" fill="#fcdcbd" stroke="${S}" stroke-width="2"/>` +
        `<polygon points="34,96 28,84 44,68 52,80" fill="#fcdcbd" stroke="${S}" stroke-width="2"/>` +
        `<circle cx="80" cy="59" r="7" fill="#34302b"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-castle',
    name: 'Castle',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<rect x="18" y="42" width="32" height="92" fill="#e6ddd0" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="110" y="42" width="32" height="92" fill="#e6ddd0" stroke="${S}" stroke-width="3.5"/>` +
        `<rect x="50" y="62" width="60" height="72" fill="#f8f0e6" stroke="${S}" stroke-width="3.5"/>` +
        `<polygon points="14,42 34,14 54,42" fill="#7c63d0" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>` +
        `<polygon points="106,42 126,14 146,42" fill="#7c63d0" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="M64,134 L64,104 Q80,86 96,104 L96,134 Z" fill="#78350f" stroke="${S}" stroke-width="3"/>` +
        ground
    ),
  },
  {
    id: 'builtin-bld-stadium',
    name: 'Stadium / Arena',
    category: 'Buildings',
    viewBox: '0 0 160 150',
    svgContent: svg(
      `<ellipse cx="80" cy="72" rx="64" ry="26" fill="#dfebf9" stroke="${S}" stroke-width="3.5"/>` +
        `<ellipse cx="80" cy="72" rx="44" ry="15" fill="#cfe3b2" stroke="${S}" stroke-width="2.5"/>` +
        `<path d="M16,72 L16,106 A64,26 0 0,0 144,106 L144,72" fill="#f8f0e6" stroke="${S}" stroke-width="3.5"/>` +
        `<line x1="48" y1="95" x2="48" y2="128" stroke="${S}" stroke-width="2.5"/>` +
        `<line x1="80" y1="98" x2="80" y2="132" stroke="${S}" stroke-width="2.5"/>` +
        `<line x1="112" y1="95" x2="112" y2="128" stroke="${S}" stroke-width="2.5"/>` +
        ground
    ),
  },
];
