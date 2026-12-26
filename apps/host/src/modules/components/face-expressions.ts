import type { StarterComponent } from './starter-svgs.js';

const HEAD_BASE = `<circle cx="60" cy="60" r="44" fill="#fffaf2" stroke="#1d1b18" stroke-width="3.5"/>`;
const CHEEK_BLUSH = `<ellipse cx="36" cy="68" rx="7" ry="4" fill="#f6b4b4" opacity="0.75"/><ellipse cx="84" cy="68" rx="7" ry="4" fill="#f6b4b4" opacity="0.75"/>`;

const wrap = (inner: string, headFill?: string): string => {
  const head = headFill
    ? `<circle cx="60" cy="60" r="44" fill="${headFill}" stroke="#1d1b18" stroke-width="3.5"/>`
    : HEAD_BASE;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${head}${inner}</svg>`;
};

export const FACE_EXPRESSION_COMPONENTS: StarterComponent[] = [
  // ── Joy & Positive ──────────────────────────────────────────────────────
  {
    id: 'builtin-face-happy',
    name: 'Face: Happy',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M36,42 Q44,37 52,42" fill="none" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M68,42 Q76,37 84,42" fill="none" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="44" cy="54" r="4.5" fill="#1d1b18"/><circle cx="76" cy="54" r="4.5" fill="#1d1b18"/>` +
        CHEEK_BLUSH +
        `<path d="M40,72 Q60,90 80,72" fill="none" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-laugh',
    name: 'Face: Big Laugh',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M35,54 Q44,41 53,54" fill="none" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>` +
        `<path d="M67,54 Q76,41 85,54" fill="none" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>` +
        CHEEK_BLUSH +
        `<path d="M36,68 Q60,66 84,68 Q80,93 60,93 Q40,93 36,68 Z" fill="#1d1b18" stroke="#1d1b18" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="M46,85 Q60,77 74,85 Q69,92 60,92 Q51,92 46,85 Z" fill="#e56b6f"/>` +
        `<path d="M42,71 L78,71" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-wink',
    name: 'Face: Wink',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M36,41 Q44,37 52,41" fill="none" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M68,40 Q76,34 84,41" fill="none" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="44" cy="54" r="4.8" fill="#1d1b18"/><circle cx="45.5" cy="52.5" r="1.4" fill="#fff"/>` +
        `<path d="M68,54 Q76,46 84,54" fill="none" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>` +
        CHEEK_BLUSH +
        `<path d="M44,75 Q61,86 78,71" fill="none" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-love',
    name: 'Face: Heart Eyes',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M44,61 C36,54 32,48 37,43 C40,40 43,43 44,45 C45,43 48,40 51,43 C56,48 52,54 44,61 Z" fill="#e5534b" stroke="#1d1b18" stroke-width="1.8"/>` +
        `<path d="M76,61 C68,54 64,48 69,43 C72,40 75,43 76,45 C77,43 80,40 83,43 C88,48 84,54 76,61 Z" fill="#e5534b" stroke="#1d1b18" stroke-width="1.8"/>` +
        CHEEK_BLUSH +
        `<path d="M42,74 Q60,91 78,74" fill="none" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-starstruck',
    name: 'Face: Starstruck',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<polygon points="44,40 46.8,48.2 55.5,48.2 48.4,53.3 51.1,61.6 44,56.6 36.9,61.6 39.6,53.3 32.5,48.2 41.2,48.2" fill="#f4b942" stroke="#1d1b18" stroke-width="1.8" stroke-linejoin="round"/>` +
        `<polygon points="76,40 78.8,48.2 87.5,48.2 80.4,53.3 83.1,61.6 76,56.6 68.9,61.6 71.6,53.3 64.5,48.2 73.2,48.2" fill="#f4b942" stroke="#1d1b18" stroke-width="1.8" stroke-linejoin="round"/>` +
        CHEEK_BLUSH +
        `<path d="M40,73 Q60,93 80,73 Z" fill="#1d1b18" stroke="#1d1b18" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="M45,75 L75,75" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-relieved',
    name: 'Face: Relieved',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M36,41 Q44,35 52,39" fill="none" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<path d="M68,39 Q76,35 84,41" fill="none" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<path d="M36,53 Q44,61 52,53" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M68,53 Q76,61 84,53" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        CHEEK_BLUSH +
        `<path d="M47,76 Q60,84 73,76" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M92,31 Q98,42 92,46 Q86,42 92,31 Z" fill="#7ec8e3" stroke="#1d1b18" stroke-width="1.8"/>`
    ),
  },
  {
    id: 'builtin-face-proud',
    name: 'Face: Proud',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M35,44 Q44,34 53,42" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M67,42 Q76,34 85,44" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M36,55 Q44,49 52,55" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M68,55 Q76,49 84,55" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        CHEEK_BLUSH +
        `<path d="M44,77 Q61,85 77,73" fill="none" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>`
    ),
  },

  // ── Sadness & Grief ─────────────────────────────────────────────────────
  {
    id: 'builtin-face-sad',
    name: 'Face: Sad',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M34,46 L52,39" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M86,46 L68,39" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="44" cy="56" r="4.5" fill="#1d1b18"/><circle cx="76" cy="56" r="4.5" fill="#1d1b18"/>` +
        `<path d="M42,84 Q60,68 78,84" fill="none" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-crying',
    name: 'Face: Crying',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M34,45 L52,38" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M86,45 L68,38" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="44" cy="54" r="5" fill="#1d1b18"/><circle cx="42.5" cy="52.5" r="1.6" fill="#fff"/>` +
        `<circle cx="76" cy="54" r="5" fill="#1d1b18"/><circle cx="74.5" cy="52.5" r="1.6" fill="#fff"/>` +
        `<path d="M77,61 Q84,74 77,79 Q70,74 77,61 Z" fill="#5da9e9" stroke="#1d1b18" stroke-width="1.8"/>` +
        `<path d="M43,85 Q60,71 77,85" fill="none" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-sobbing',
    name: 'Face: Sobbing',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M34,42 L52,36" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M86,42 L68,36" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<rect x="37" y="55" width="13" height="36" rx="4" fill="#7ec8e3" opacity="0.85"/>` +
        `<rect x="70" y="55" width="13" height="36" rx="4" fill="#7ec8e3" opacity="0.85"/>` +
        `<path d="M35,51 L52,55 L35,58" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M85,51 L68,55 L85,58" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<ellipse cx="60" cy="80" rx="13" ry="11" fill="#1d1b18"/>` +
        `<path d="M51,85 Q60,78 69,85" fill="#e56b6f"/>`
    ),
  },
  {
    id: 'builtin-face-disappointed',
    name: 'Face: Disappointed',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M34,47 L52,42" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M86,47 L68,42" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M36,56 Q44,63 52,56" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M68,56 Q76,63 84,56" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M44,82 Q60,71 76,82" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-heartbroken',
    name: 'Face: Heartbroken',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M35,45 L51,38" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M85,45 L69,38" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="44" cy="55" r="4.2" fill="#1d1b18"/><circle cx="76" cy="55" r="4.2" fill="#1d1b18"/>` +
        `<path d="M44,83 Q52,75 60,80 Q68,75 76,83" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M92,36 C86,31 83,26 87,22 C89,20 91,22 92,24 C93,22 95,20 97,22 C101,26 98,31 92,36 Z" fill="#e5534b" stroke="#1d1b18" stroke-width="1.6"/>` +
        `<polyline points="92,23 90,28 94,31 92,36" fill="none" stroke="#fffaf2" stroke-width="1.5"/>`
    ),
  },
  {
    id: 'builtin-face-pleading',
    name: 'Face: Pleading',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M35,40 L51,34" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<path d="M85,40 L69,34" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<circle cx="44" cy="54" r="9" fill="#1d1b18"/><circle cx="40.5" cy="50.5" r="3.2" fill="#fff"/><circle cx="47.5" cy="57" r="1.5" fill="#fff"/>` +
        `<circle cx="76" cy="54" r="9" fill="#1d1b18"/><circle cx="72.5" cy="50.5" r="3.2" fill="#fff"/><circle cx="79.5" cy="57" r="1.5" fill="#fff"/>` +
        CHEEK_BLUSH +
        `<path d="M51,78 Q60,72 69,78" fill="none" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>`
    ),
  },

  // ── Anger & Frustration ─────────────────────────────────────────────────
  {
    id: 'builtin-face-angry',
    name: 'Face: Angry',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<line x1="34" y1="39" x2="54" y2="49" stroke="#1d1b18" stroke-width="4" stroke-linecap="round"/>` +
        `<line x1="86" y1="39" x2="66" y2="49" stroke="#1d1b18" stroke-width="4" stroke-linecap="round"/>` +
        `<circle cx="44" cy="57" r="4.5" fill="#1d1b18"/><circle cx="76" cy="57" r="4.5" fill="#1d1b18"/>` +
        `<path d="M41,83 Q60,69 79,83" fill="none" stroke="#1d1b18" stroke-width="3.8" stroke-linecap="round"/>`,
      '#fde3d6'
    ),
  },
  {
    id: 'builtin-face-furious',
    name: 'Face: Furious',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<line x1="32" y1="36" x2="54" y2="48" stroke="#1d1b18" stroke-width="4.5" stroke-linecap="round"/>` +
        `<line x1="88" y1="36" x2="66" y2="48" stroke="#1d1b18" stroke-width="4.5" stroke-linecap="round"/>` +
        `<circle cx="44" cy="56" r="4" fill="#1d1b18"/><circle cx="76" cy="56" r="4" fill="#1d1b18"/>` +
        `<rect x="38" y="70" width="44" height="17" rx="5" fill="#1d1b18"/>` +
        `<rect x="42" y="73" width="36" height="5" rx="1" fill="#fff"/>` +
        `<rect x="42" y="80" width="36" height="4" rx="1" fill="#fff"/>` +
        `<path d="M84,22 L87,28 L93,26 M96,35 L90,33 L91,39 M81,36 L84,31 L78,31" fill="none" stroke="#e5534b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      '#f9c6bd'
    ),
  },
  {
    id: 'builtin-face-eyeroll',
    name: 'Face: Eye Roll',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<circle cx="44" cy="53" r="9.5" fill="#fff" stroke="#1d1b18" stroke-width="2.6"/>` +
        `<circle cx="76" cy="53" r="9.5" fill="#fff" stroke="#1d1b18" stroke-width="2.6"/>` +
        `<circle cx="44" cy="47" r="3.6" fill="#1d1b18"/><circle cx="76" cy="47" r="3.6" fill="#1d1b18"/>` +
        `<line x1="45" y1="79" x2="75" y2="79" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-skeptical',
    name: 'Face: Skeptical',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M34,47 L53,45" stroke="#1d1b18" stroke-width="3.4" stroke-linecap="round"/>` +
        `<path d="M67,42 Q76,32 86,40" fill="none" stroke="#1d1b18" stroke-width="3.4" stroke-linecap="round"/>` +
        `<circle cx="47" cy="56" r="4.5" fill="#1d1b18"/><circle cx="79" cy="55" r="4.5" fill="#1d1b18"/>` +
        `<path d="M44,80 Q60,76 74,82" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-grumpy',
    name: 'Face: Grumpy Pout',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<line x1="34" y1="42" x2="53" y2="49" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>` +
        `<line x1="86" y1="42" x2="67" y2="49" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>` +
        `<circle cx="44" cy="57" r="4" fill="#1d1b18"/><circle cx="76" cy="57" r="4" fill="#1d1b18"/>` +
        `<path d="M47,76 Q60,70 73,76" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M53,83 Q60,86 67,83" fill="none" stroke="#1d1b18" stroke-width="2.5" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-shouting',
    name: 'Face: Shouting',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<line x1="32" y1="36" x2="52" y2="47" stroke="#1d1b18" stroke-width="4" stroke-linecap="round"/>` +
        `<line x1="88" y1="36" x2="68" y2="47" stroke="#1d1b18" stroke-width="4" stroke-linecap="round"/>` +
        `<circle cx="44" cy="55" r="4.5" fill="#1d1b18"/><circle cx="76" cy="55" r="4.5" fill="#1d1b18"/>` +
        `<ellipse cx="60" cy="79" rx="18" ry="15" fill="#1d1b18"/>` +
        `<path d="M45,73 Q60,70 75,73" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>` +
        `<ellipse cx="60" cy="88" rx="9" ry="5" fill="#e56b6f"/>` +
        `<line x1="106" y1="54" x2="115" y2="49" stroke="#e5534b" stroke-width="3" stroke-linecap="round"/>` +
        `<line x1="107" y1="64" x2="117" y2="64" stroke="#e5534b" stroke-width="3" stroke-linecap="round"/>` +
        `<line x1="105" y1="74" x2="114" y2="79" stroke="#e5534b" stroke-width="3" stroke-linecap="round"/>`
    ),
  },

  // ── Fear, Surprise & Shock ──────────────────────────────────────────────
  {
    id: 'builtin-face-surprised',
    name: 'Face: Surprised',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M35,38 Q44,30 53,38" fill="none" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M67,38 Q76,30 85,38" fill="none" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="44" cy="53" r="6.5" fill="#fff" stroke="#1d1b18" stroke-width="2.6"/><circle cx="44" cy="53" r="2.8" fill="#1d1b18"/>` +
        `<circle cx="76" cy="53" r="6.5" fill="#fff" stroke="#1d1b18" stroke-width="2.6"/><circle cx="76" cy="53" r="2.8" fill="#1d1b18"/>` +
        `<ellipse cx="60" cy="80" rx="8" ry="10" fill="#1d1b18"/>`
    ),
  },
  {
    id: 'builtin-face-shocked',
    name: 'Face: Shocked',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M33,34 Q44,24 54,34" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M66,34 Q76,24 87,34" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<circle cx="44" cy="51" r="9.5" fill="#fff" stroke="#1d1b18" stroke-width="2.8"/><circle cx="44" cy="51" r="2" fill="#1d1b18"/>` +
        `<circle cx="76" cy="51" r="9.5" fill="#fff" stroke="#1d1b18" stroke-width="2.8"/><circle cx="76" cy="51" r="2" fill="#1d1b18"/>` +
        `<ellipse cx="60" cy="80" rx="13" ry="15" fill="#1d1b18"/>` +
        `<line x1="12" y1="22" x2="21" y2="29" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<line x1="108" y1="22" x2="99" y2="29" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<line x1="60" y1="4" x2="60" y2="12" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-scared',
    name: 'Face: Scared',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M34,42 L51,35" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M86,42 L69,35" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="44" cy="53" r="8" fill="#fff" stroke="#1d1b18" stroke-width="2.5"/><circle cx="44" cy="54" r="2.2" fill="#1d1b18"/>` +
        `<circle cx="76" cy="53" r="8" fill="#fff" stroke="#1d1b18" stroke-width="2.5"/><circle cx="76" cy="54" r="2.2" fill="#1d1b18"/>` +
        `<path d="M40,80 Q46,74 52,80 Q58,86 64,80 Q70,74 76,80 Q80,84 82,79" fill="none" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M90,34 Q96,44 90,48 Q84,44 90,34 Z" fill="#5da9e9" stroke="#1d1b18" stroke-width="1.6"/>`
    ),
  },
  {
    id: 'builtin-face-terrified',
    name: 'Face: Terrified',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<line x1="36" y1="22" x2="36" y2="38" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/>` +
        `<line x1="46" y1="19" x2="46" y2="35" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/>` +
        `<line x1="56" y1="18" x2="56" y2="34" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/>` +
        `<line x1="66" y1="18" x2="66" y2="34" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/>` +
        `<line x1="76" y1="20" x2="76" y2="36" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/>` +
        `<circle cx="44" cy="53" r="8.5" fill="#fff" stroke="#1d1b18" stroke-width="2.6"/><circle cx="44" cy="53" r="1.8" fill="#1d1b18"/>` +
        `<circle cx="76" cy="53" r="8.5" fill="#fff" stroke="#1d1b18" stroke-width="2.6"/><circle cx="76" cy="53" r="1.8" fill="#1d1b18"/>` +
        `<rect x="38" y="72" width="44" height="15" rx="6" fill="#fff" stroke="#1d1b18" stroke-width="2.8"/>` +
        `<polyline points="42,79 48,74 54,84 60,74 66,84 72,74 78,79" fill="none" stroke="#1d1b18" stroke-width="2.2" stroke-linejoin="round"/>`,
      '#e6eef7'
    ),
  },
  {
    id: 'builtin-face-mindblown',
    name: 'Face: Mind Blown',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent:
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">` +
      `<path d="M22,68 A40,40 0 1,0 98,68 L98,66 Q60,52 22,66 Z" fill="#fffaf2" stroke="#1d1b18" stroke-width="3.5" stroke-linejoin="round"/>` +
      `<circle cx="44" cy="70" r="6" fill="#fff" stroke="#1d1b18" stroke-width="2.4"/><circle cx="44" cy="70" r="2.2" fill="#1d1b18"/>` +
      `<circle cx="76" cy="70" r="6" fill="#fff" stroke="#1d1b18" stroke-width="2.4"/><circle cx="76" cy="70" r="2.2" fill="#1d1b18"/>` +
      `<ellipse cx="60" cy="91" rx="9" ry="9" fill="#1d1b18"/>` +
      `<circle cx="60" cy="36" r="14" fill="#fcdcbd" stroke="#1d1b18" stroke-width="2.2"/>` +
      `<circle cx="42" cy="40" r="9" fill="#f4b942" stroke="#1d1b18" stroke-width="2"/>` +
      `<circle cx="78" cy="40" r="9" fill="#f4b942" stroke="#1d1b18" stroke-width="2"/>` +
      `<line x1="60" y1="8" x2="60" y2="17" stroke="#e5534b" stroke-width="2.8" stroke-linecap="round"/>` +
      `<line x1="30" y1="20" x2="36" y2="27" stroke="#e5534b" stroke-width="2.8" stroke-linecap="round"/>` +
      `<line x1="90" y1="20" x2="84" y2="27" stroke="#e5534b" stroke-width="2.8" stroke-linecap="round"/>` +
      `</svg>`,
  },
  {
    id: 'builtin-face-nervous',
    name: 'Face: Nervous Sweat',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M35,44 L51,38" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<path d="M85,44 L69,38" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<circle cx="46" cy="55" r="4.2" fill="#1d1b18"/><circle cx="78" cy="55" r="4.2" fill="#1d1b18"/>` +
        `<rect x="42" y="72" width="36" height="12" rx="6" fill="#fff" stroke="#1d1b18" stroke-width="2.8"/>` +
        `<line x1="46" y1="78" x2="74" y2="78" stroke="#1d1b18" stroke-width="2"/>` +
        `<line x1="54" y1="72" x2="54" y2="84" stroke="#1d1b18" stroke-width="1.8"/>` +
        `<line x1="66" y1="72" x2="66" y2="84" stroke="#1d1b18" stroke-width="1.8"/>` +
        `<path d="M89,28 Q97,41 89,46 Q81,41 89,28 Z" fill="#5da9e9" stroke="#1d1b18" stroke-width="2"/>`
    ),
  },

  // ── Thinking, Confusion & Social ────────────────────────────────────────
  {
    id: 'builtin-face-thinking',
    name: 'Face: Thinking',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M35,43 Q44,34 53,42" fill="none" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M68,45 L85,45" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="44" cy="53" r="4.2" fill="#1d1b18"/><circle cx="76" cy="53" r="4.2" fill="#1d1b18"/>` +
        `<path d="M47,75 Q60,74 71,72" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M34,98 L45,84 Q49,79 54,82 L49,92 L65,86 Q69,85 68,90 L52,102 Z" fill="#fffaf2" stroke="#1d1b18" stroke-width="2.6" stroke-linejoin="round"/>`
    ),
  },
  {
    id: 'builtin-face-confused',
    name: 'Face: Confused',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M35,46 L52,42" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M67,39 Q76,30 85,39" fill="none" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="44" cy="55" r="4.5" fill="#1d1b18"/><circle cx="76" cy="52" r="5.5" fill="#fff" stroke="#1d1b18" stroke-width="2.4"/><circle cx="76" cy="52" r="2.2" fill="#1d1b18"/>` +
        `<path d="M42,80 Q50,74 58,80 Q66,86 76,77" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M96,24 Q96,17 103,17 Q109,17 109,23 Q109,27 103,30 L103,34" fill="none" stroke="#7c63d0" stroke-width="3.2" stroke-linecap="round"/>` +
        `<circle cx="103" cy="40" r="2" fill="#7c63d0"/>`
    ),
  },
  {
    id: 'builtin-face-shy',
    name: 'Face: Shy Blush',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M36,44 Q44,39 52,44" fill="none" stroke="#1d1b18" stroke-width="2.6" stroke-linecap="round"/>` +
        `<path d="M68,44 Q76,39 84,44" fill="none" stroke="#1d1b18" stroke-width="2.6" stroke-linecap="round"/>` +
        `<circle cx="44" cy="56" r="4" fill="#1d1b18"/><circle cx="76" cy="56" r="4" fill="#1d1b18"/>` +
        `<ellipse cx="34" cy="68" rx="9" ry="5.5" fill="#f39c9c" opacity="0.8"/>` +
        `<ellipse cx="86" cy="68" rx="9" ry="5.5" fill="#f39c9c" opacity="0.8"/>` +
        `<line x1="31" y1="66" x2="29" y2="70" stroke="#d9577a" stroke-width="1.5"/>` +
        `<line x1="36" y1="66" x2="34" y2="70" stroke="#d9577a" stroke-width="1.5"/>` +
        `<line x1="84" y1="66" x2="82" y2="70" stroke="#d9577a" stroke-width="1.5"/>` +
        `<line x1="89" y1="66" x2="87" y2="70" stroke="#d9577a" stroke-width="1.5"/>` +
        `<path d="M51,75 Q60,82 69,75" fill="none" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-smug',
    name: 'Face: Smug',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M34,43 L52,47" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M68,47 L86,41" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M35,54 L53,54 A9,7 0 0,1 35,54 Z" fill="#fff" stroke="#1d1b18" stroke-width="2.2"/>` +
        `<circle cx="46" cy="56" r="2.6" fill="#1d1b18"/>` +
        `<path d="M67,54 L85,54 A9,7 0 0,1 67,54 Z" fill="#fff" stroke="#1d1b18" stroke-width="2.2"/>` +
        `<circle cx="78" cy="56" r="2.6" fill="#1d1b18"/>` +
        `<path d="M46,79 Q64,84 80,71" fill="none" stroke="#1d1b18" stroke-width="3.4" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-suspicious',
    name: 'Face: Suspicious',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<line x1="34" y1="47" x2="53" y2="49" stroke="#1d1b18" stroke-width="3.4" stroke-linecap="round"/>` +
        `<line x1="67" y1="49" x2="86" y2="47" stroke="#1d1b18" stroke-width="3.4" stroke-linecap="round"/>` +
        `<rect x="35" y="54" width="18" height="4.5" rx="2" fill="#1d1b18"/>` +
        `<rect x="67" y="54" width="18" height="4.5" rx="2" fill="#1d1b18"/>` +
        `<line x1="48" y1="79" x2="72" y2="77" stroke="#1d1b18" stroke-width="3.4" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-embarrassed',
    name: 'Face: Flustered',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M35,42 L51,37" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<path d="M85,42 L69,37" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<line x1="36" y1="53" x2="50" y2="57" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<line x1="84" y1="53" x2="70" y2="57" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<ellipse cx="36" cy="67" rx="10" ry="5.5" fill="#f39c9c" opacity="0.85"/>` +
        `<ellipse cx="84" cy="67" rx="10" ry="5.5" fill="#f39c9c" opacity="0.85"/>` +
        `<path d="M44,80 Q50,74 56,80 Q62,86 68,80 Q74,74 78,80" fill="none" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M92,31 Q98,41 92,45 Q86,41 92,31 Z" fill="#5da9e9" stroke="#1d1b18" stroke-width="1.6"/>`,
      '#fde8e8'
    ),
  },

  // ── Physical States & Special Reactions ─────────────────────────────────
  {
    id: 'builtin-face-sleepy',
    name: 'Face: Sleepy',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M35,54 Q44,61 53,54" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M67,54 Q76,61 85,54" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<ellipse cx="60" cy="79" rx="7" ry="9" fill="#1d1b18"/>` +
        `<path d="M88,26 L98,26 L88,36 L98,36" fill="none" stroke="#2f86ce" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M101,14 L109,14 L101,22 L109,22" fill="none" stroke="#2f86ce" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
    ),
  },
  {
    id: 'builtin-face-dizzy',
    name: 'Face: Dizzy',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M44,53 m-7,0 a7,7 0 1,0 14,0 a5,5 0 1,0 -10,0 a2.8,2.8 0 1,0 5.6,0" fill="none" stroke="#1d1b18" stroke-width="2.6" stroke-linecap="round"/>` +
        `<path d="M76,53 m-7,0 a7,7 0 1,0 14,0 a5,5 0 1,0 -10,0 a2.8,2.8 0 1,0 5.6,0" fill="none" stroke="#1d1b18" stroke-width="2.6" stroke-linecap="round"/>` +
        `<path d="M42,80 Q49,73 56,80 Q63,87 70,80 Q75,75 79,79" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-ko',
    name: 'Face: Knocked Out',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<line x1="36" y1="45" x2="52" y2="61" stroke="#1d1b18" stroke-width="3.6" stroke-linecap="round"/>` +
        `<line x1="52" y1="45" x2="36" y2="61" stroke="#1d1b18" stroke-width="3.6" stroke-linecap="round"/>` +
        `<line x1="68" y1="45" x2="84" y2="61" stroke="#1d1b18" stroke-width="3.6" stroke-linecap="round"/>` +
        `<line x1="84" y1="45" x2="68" y2="61" stroke="#1d1b18" stroke-width="3.6" stroke-linecap="round"/>` +
        `<line x1="45" y1="79" x2="75" y2="79" stroke="#1d1b18" stroke-width="3.4" stroke-linecap="round"/>` +
        `<path d="M62,79 L62,88 Q68,94 74,88 L74,79 Z" fill="#e56b6f" stroke="#1d1b18" stroke-width="2"/>`
    ),
  },
  {
    id: 'builtin-face-sick',
    name: 'Face: Nauseous',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M34,47 L52,41" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M86,47 L68,41" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M36,55 Q44,61 52,55" fill="none" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M68,55 Q76,61 84,55" fill="none" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M40,80 Q47,73 54,80 Q61,87 68,80 Q75,73 80,80" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M39,76 Q35,82 40,85" fill="none" stroke="#1d1b18" stroke-width="2.4" stroke-linecap="round"/>` +
        `<path d="M81,76 Q85,82 80,85" fill="none" stroke="#1d1b18" stroke-width="2.4" stroke-linecap="round"/>`,
      '#dcefd4'
    ),
  },
  {
    id: 'builtin-face-disgusted',
    name: 'Face: Disgusted',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M35,45 L51,52 L35,59" fill="none" stroke="#1d1b18" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M85,45 L69,52 L85,59" fill="none" stroke="#1d1b18" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M41,77 Q60,67 79,77" fill="none" stroke="#1d1b18" stroke-width="3.4" stroke-linecap="round"/>` +
        `<path d="M52,75 L52,88 Q60,95 68,88 L68,75 Z" fill="#e56b6f" stroke="#1d1b18" stroke-width="2.2" stroke-linejoin="round"/>` +
        `<line x1="60" y1="75" x2="60" y2="87" stroke="#1d1b18" stroke-width="1.8"/>`
    ),
  },
  {
    id: 'builtin-face-neutral',
    name: 'Face: Deadpan',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<line x1="36" y1="43" x2="52" y2="43" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<line x1="68" y1="43" x2="84" y2="43" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<circle cx="44" cy="54" r="4" fill="#1d1b18"/><circle cx="76" cy="54" r="4" fill="#1d1b18"/>` +
        `<line x1="43" y1="79" x2="77" y2="79" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-kiss',
    name: 'Face: Kiss',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M36,53 Q44,45 52,53" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M68,53 Q76,45 84,53" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round"/>` +
        CHEEK_BLUSH +
        `<path d="M56,70 Q65,73 58,78 Q66,82 56,86" fill="none" stroke="#1d1b18" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M90,62 C85,57 83,53 86,50 C88,48 90,50 90,52 C90,50 92,48 94,50 C97,53 95,57 90,62 Z" fill="#e5534b" stroke="#1d1b18" stroke-width="1.5"/>`
    ),
  },
  {
    id: 'builtin-face-cool',
    name: 'Face: Cool Shades',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<rect x="26" y="42" width="30" height="20" rx="5" fill="#1d1b18"/>` +
        `<rect x="64" y="42" width="30" height="20" rx="5" fill="#1d1b18"/>` +
        `<line x1="56" y1="49" x2="64" y2="49" stroke="#1d1b18" stroke-width="4"/>` +
        `<line x1="17" y1="47" x2="26" y2="47" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>` +
        `<line x1="94" y1="47" x2="103" y2="47" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>` +
        `<line x1="33" y1="46" x2="39" y2="57" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.65"/>` +
        `<line x1="71" y1="46" x2="77" y2="57" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.65"/>` +
        `<path d="M44,76 Q62,88 78,72" fill="none" stroke="#1d1b18" stroke-width="3.5" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'builtin-face-shush',
    name: 'Face: Shush',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<path d="M35,43 Q44,38 52,43" fill="none" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<path d="M68,43 Q76,38 85,43" fill="none" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<circle cx="44" cy="54" r="4.5" fill="#1d1b18"/><circle cx="76" cy="54" r="4.5" fill="#1d1b18"/>` +
        `<circle cx="60" cy="76" r="5" fill="none" stroke="#1d1b18" stroke-width="2.8"/>` +
        `<rect x="55" y="69" width="10" height="31" rx="5" fill="#fffaf2" stroke="#1d1b18" stroke-width="2.8"/>`
    ),
  },
  {
    id: 'builtin-face-zipped',
    name: 'Face: Zipped Mouth',
    category: 'Expressions',
    viewBox: '0 0 120 120',
    svgContent: wrap(
      `<line x1="36" y1="43" x2="52" y2="43" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<line x1="68" y1="43" x2="84" y2="43" stroke="#1d1b18" stroke-width="2.8" stroke-linecap="round"/>` +
        `<circle cx="44" cy="54" r="4.5" fill="#1d1b18"/><circle cx="76" cy="54" r="4.5" fill="#1d1b18"/>` +
        `<line x1="39" y1="78" x2="81" y2="78" stroke="#1d1b18" stroke-width="3" stroke-linecap="round"/>` +
        `<line x1="45" y1="73" x2="45" y2="83" stroke="#1d1b18" stroke-width="2.5"/>` +
        `<line x1="53" y1="73" x2="53" y2="83" stroke="#1d1b18" stroke-width="2.5"/>` +
        `<line x1="61" y1="73" x2="61" y2="83" stroke="#1d1b18" stroke-width="2.5"/>` +
        `<line x1="69" y1="73" x2="69" y2="83" stroke="#1d1b18" stroke-width="2.5"/>` +
        `<rect x="75" y="74" width="9" height="12" rx="2" fill="#c6bbac" stroke="#1d1b18" stroke-width="2"/>`
    ),
  },
];
