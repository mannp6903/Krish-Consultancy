// The feather that sweeps across the screen on a page change, and the flag
// strip under the name in the header (scripts/make-logo.mjs). The mark was once
// drawn here in code after the client's own logo; the site now uses the logo
// itself, and only the feather (withK: false) and the flags are still drawn.
// The drawing follows the client's logo
// (scripts/logo/client-logo.jpg): a gold serif K (high-contrast, like a Roman
// inscription capital: a heavy stem, a hairline arm and a leg that ends in a
// broad foot), with a peacock feather (mor pankh: Krish, for Krishna, who wears
// one in his hair) laid across it. The feather's eye sits on the stem; its
// quill runs down across the leg. The strands follow the reference: they were
// traced from it by scripts/logo/make-feather.py (scripts/logo/feather.json).
//
// Units: the K's cap height is 1000, its baseline y = 1000, y runs down.
// Used by scripts/make-logo.mjs and scripts/logo/make-feather.py.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const r = (n) => Math.round(n * 10) / 10;
const P = (x, y) => `${r(x)} ${r(y)}`;

// ---------- The K ----------
// Measured from the reference. A stem with bracketed serifs; a hairline arm 28
// wide with a serif, a big bracket on its left and a small one on its right;
// a leg that leaves the arm and flares into a foot. All three run clockwise, so
// one path fills them as a single shape.
const armL = (y) => 830.56 - 0.904 * y, armR = (y) => 858.56 - 0.904 * y;
const yArmL = (x) => (830.56 - x) / 0.904, yArmR = (x) => (858.56 - x) / 0.904;
const stem = 'M40 0H398V16C330 18 292 34 286 100V900C292 962 330 982 398 984V1000H40V984C108 982 150 962 156 900V100C150 34 108 18 40 16Z';
const arm = `M${P(250, yArmL(250))}L${P(armL(140), 140)}C750 75 735 14 647 9V0H922V9C860 14 ${P(armR(36), 36)} ${P(armR(50), 50)}L${P(250, yArmR(250))}Z`;
const leg = 'M445 453C490 458 579 500 623 560L832 881C862 930 905 985 995 1000H853C780 985 680 885 656 833L418 482Z';
export const K = { d: stem + arm + leg, box: [40, 0, 995, 1000] };

// ---------- The eye and the quill ----------
// The eye's rings, traced on the reference: the outer gold, the teal ring, the
// blue ring and the dark heart with its notch. c is the centre of the heart,
// where the fine lines in the gold and the blue radiate from.
export const EYE = {
  outer: [[160.6, 305.1], [190.9, 308.5], [215.2, 319.1], [236.4, 336.7], [254.5, 360.9], [268.2, 388.8], [277.3, 417.6], [279.4, 444.8], [274.2, 469.1], [262.1, 490.9], [242.4, 510], [221.2, 523.6], [204.5, 531.2], [184.8, 528.2], [157.6, 520.6], [130.3, 505.5], [109.1, 484.2], [95.5, 457], [88.5, 426.7], [89.4, 396.4], [97, 366.1], [112.1, 338.8], [133.3, 317.6]],
  ring: [[163.6, 323], [190.9, 325.1], [218.2, 335.8], [239.4, 354.5], [254.5, 378.2], [263.6, 405.5], [266.7, 432.7], [263.6, 460], [253, 484.2], [236.4, 502.4], [212.1, 514.5], [187.9, 515.1], [160.6, 508.5], [133.3, 493.3], [113.6, 469.1], [103.6, 438.8], [102.4, 408.5], [106.7, 378.2], [118.2, 352.4], [139.4, 331.2]],
  blue: [[181.8, 391.2], [212.1, 394.2], [235.8, 408.5], [248.5, 431.2], [252.1, 457], [246.1, 481.2], [231.8, 497.9], [206.1, 506.1], [177.3, 503], [148.5, 493.3], [128.8, 473.6], [121.8, 447.9], [128.8, 417.6], [151.5, 397.9]],
  core: [[184.8, 395.8], [212.1, 401.8], [227.3, 417.6], [231.8, 440.3], [228.8, 463], [219.7, 480.6], [212.1, 478.2], [204.5, 460], [197, 449.4], [190.9, 447.3], [184.8, 450.9], [178.8, 464.5], [174.2, 484.2], [159.1, 484.2], [145.5, 469.1], [138.8, 440.3], [145.5, 414.5], [162.1, 399.4]],
  c: [184.2, 440.3], purple: [207.6, 510],
};
// The quill: from the notch of the eye, down across the stem and the leg.
export const QUILL = [[191, 452], [232, 640], [560, 872], [742, 960]];

// ---------- Colours ----------
export const colours = {
  // the K's foil, on navy and (one step deeper) on light grounds
  gold: [['0', '#f7df9c'], ['.42', '#e4ba64'], ['.68', '#d2a14b'], ['1', '#efcf83']],
  goldLight: [['0', '#d8a94e'], ['.42', '#b98a32'], ['.68', '#a37421'], ['1', '#c99a3c']],
  // the strands, from the reference
  strands: { indigo: '#33498a', blue: '#3a66a6', sea: '#2d7d93', teal: '#23857e', green: '#4e9a70', tealLight: '#3c9e8f', pale: '#b9c48a', gold: '#d9b45f' },
  strandGoldLight: '#b98a32',
  quill: '#efcb78', quillLight: '#b98a32',
  eye: {
    outer: ['#e6c86c', '#cdae58'], gold: ['#dcb256', '#c39a45', '#a7843c'], lines: '#76561f', ring: '#3a6f62',
    blue: ['#72b6cf', '#5399b3', '#3f8098'], blueLines: '#2c6377', blueEdge: '#2f6f7a', core: ['#0d2445', '#163a60', '#255777'], purple: '#5a5064',
  },
};
const stops = (list) => list.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
export const goldGradient = (id, light = false) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="995" y2="1000">${stops(light ? colours.goldLight : colours.gold)}</linearGradient>`;

// ---------- Drawing helpers ----------
// A closed Catmull-Rom spline through pts, as cubic Béziers.
function loop(pts) {
  const n = pts.length, q = (i) => pts[(i + n) % n];
  let d = `M${P(...q(0))}`;
  for (let i = 0; i < n; i++) {
    const p0 = q(i - 1), p1 = q(i), p2 = q(i + 1), p3 = q(i + 2);
    d += `C${P(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)} ${P(p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)} ${P(...p2)}`;
  }
  return d + 'Z';
}
// Numbers in tenths, written short: relative moves, no leading zeros, no space before a minus.
const num = (t) => { const s = (t / 10).toString(); return s.replace(/^(-?)0\./, '$1.'); };
const nums = (list) => list.map(num).reduce((a, s) => a + (a && s[0] !== '-' ? ' ' : '') + s, '');
// An open Catmull-Rom spline through pts, closed straight back to the start:
// one strand's outline. Written as relative c/s commands, which a
// Catmull-Rom spline fits exactly.
function ring(pts) {
  const T = pts.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)]);
  const n = T.length, q = (i) => T[Math.max(0, Math.min(n - 1, i))];
  let cur = T[0], d = `M${nums(cur)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = q(i - 1), p1 = q(i), p2 = q(i + 1), p3 = q(i + 2);
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6].map(Math.round);
    const rel = (p) => [p[0] - cur[0], p[1] - cur[1]];
    if (i === 0) { const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6].map(Math.round); d += `c${nums([...rel(c1), ...rel(c2), ...rel(p2)])}`; }
    else d += `s${nums([...rel(c2), ...rel(p2)])}`;
    cur = p2;
  }
  return d + 'z';
}
// A tapered strand: from its base (w0 wide) to a point at its tip.
function strandPath(pts, w0) {
  if (pts.length === 2) pts = [pts[0], [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2], pts[1]];
  const n = pts.length, seg = [0];
  for (let i = 1; i < n; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = seg[n - 1] || 1, left = [], right = [];
  for (let i = 0; i < n - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i + 1];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const s = seg[i] / L, w = (w0 * Math.min(1, 0.45 + 5 * s) * Math.pow(1 - s, 0.7)) / 2;
    left.push([pts[i][0] - ty * w, pts[i][1] + tx * w]); right.unshift([pts[i][0] + ty * w, pts[i][1] - tx * w]);
  }
  return ring([...left, pts[n - 1], ...right]);
}
// The quill: a tapered stroke along QUILL, thin through the eye.
function quillPath(w1, w2, w3) {
  const p = QUILL, n = 40, L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, b = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
    const db = [-3 * (1 - t) ** 2, 3 * (1 - t) ** 2 - 6 * t * (1 - t), 6 * t * (1 - t) - 3 * t * t, 3 * t * t];
    const x = b.reduce((s, v, k) => s + v * p[k][0], 0), y = b.reduce((s, v, k) => s + v * p[k][1], 0);
    let tx = db.reduce((s, v, k) => s + v * p[k][0], 0), ty = db.reduce((s, v, k) => s + v * p[k][1], 0);
    const l = Math.hypot(tx, ty); tx /= l; ty /= l;
    const w = (t < 0.1 ? w1 : t < 0.2 ? w1 + (w2 - w1) * ((t - 0.1) / 0.1) : w2 - (w2 - w3) * ((t - 0.2) / 0.8)) / 2;
    L.push([x - ty * w, y + tx * w]); R.unshift([x + ty * w, y - tx * w]);
  }
  return 'M' + [...L, ...R].map((q) => P(...q)).join('L') + 'Z';
}

// ---------- The feather's strands ----------
const featherFile = fileURLToPath(new URL('./feather.json', import.meta.url));
const FEATHER = existsSync(featherFile) ? JSON.parse(readFileSync(featherFile, 'utf8')) : { full: { spacing: 5, strands: [] }, small: { spacing: 11, strands: [] }, tiny: { spacing: 19, strands: [] } };
// Alone, without the K, a few traced fragments show that the K hides: bits of
// its gold edge where the arm meets the leg, and strands near its serifs. The
// feather alone keeps the strands near its axis (the plume above the eye, then
// the quill) and drops gold ones that stray from it.
const AXIS = (() => {
  const a = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10; a.push([120 + (EYE.c[0] - 120) * t, 40 + (EYE.c[1] - 40) * t]); }
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, b = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
    a.push([b.reduce((s, v, k) => s + v * QUILL[k][0], 0), b.reduce((s, v, k) => s + v * QUILL[k][1], 0)]);
  }
  return a;
})();
const axisDist = (p) => {
  let m = Infinity;
  for (let i = 1; i < AXIS.length; i++) {
    const [ax, ay] = AXIS[i - 1], dx = AXIS[i][0] - ax, dy = AXIS[i][1] - ay;
    const t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1)));
    m = Math.min(m, Math.hypot(p[0] - ax - t * dx, p[1] - ay - t * dy));
  }
  return m;
};
const onFeather = (s) => { const d = Math.min(...s.p.map(axisDist)); return d <= 205 && !(s.k === 'gold' && d > 120); };
// darkest first, so the light and gold strands lie on top
const ORDER = ['indigo', 'blue', 'sea', 'teal', 'green', 'tealLight', 'pale', 'gold'];

// ---------- The eye ----------
// Detail levels: full for logo files and print; small for the website (under
// about 120px tall); tiny for favicons. Smaller sizes have fewer, broader
// strands and a plainer eye.
function eye({ id, detail, mono, ink, ground }) {
  const E = EYE, c = E.c, full = detail === 'full', tiny = detail === 'tiny';
  if (mono) {
    let g = `<path d="${loop(E.outer)}" fill="${ink}" stroke="${ground}" stroke-width="${tiny ? 10 : full ? 4 : 7}"/>`;
    g += `<path d="${loop(E.ring)}" fill="none" stroke="${ground}" stroke-width="${tiny ? 10 : full ? 4.5 : 7}"/>`;
    g += `<path d="${loop(E.blue)}" fill="${ground}"/><path d="${loop(E.core)}" fill="${ink}"/>`;
    return { defs: '', body: g };
  }
  const C = colours.eye;
  let defs = `<linearGradient id="${id}o" x1="0" y1="300" x2="0" y2="530" gradientUnits="userSpaceOnUse">${stops([['0', C.outer[0]], ['1', C.outer[1]]])}</linearGradient>` +
    `<radialGradient id="${id}g" cx="${c[0]}" cy="${c[1] - 30}" r="120" gradientUnits="userSpaceOnUse">${stops([['0', C.gold[0]], ['.65', C.gold[1]], ['1', C.gold[2]]])}</radialGradient>` +
    `<radialGradient id="${id}b" cx="${c[0] + 12}" cy="${c[1] - 10}" r="72" gradientUnits="userSpaceOnUse">${stops([['0', C.blue[0]], ['.6', C.blue[1]], ['1', C.blue[2]]])}</radialGradient>` +
    `<radialGradient id="${id}k" cx="${c[0] - 16}" cy="${c[1] - 18}" r="70" gradientUnits="userSpaceOnUse">${stops([['0', C.core[0]], ['.65', C.core[1]], ['1', C.core[2]]])}</radialGradient>`;
  let g = `<path d="${loop(E.outer)}" fill="url(#${id}o)"/><path d="${loop(E.ring)}" fill="url(#${id}g)"/>`;
  if (full) {
    // fine lines radiating from the heart, in the gold and in the blue
    let lines = '';
    for (let i = 0; i < 100; i++) { const a = (i / 100) * Math.PI * 2; lines += `M${P(c[0] + Math.cos(a) * 40, c[1] + Math.sin(a) * 40)}L${P(c[0] + Math.cos(a) * 150, c[1] + Math.sin(a) * 150)}`; }
    const pu = E.purple;
    defs += `<radialGradient id="${id}p" cx="${pu[0]}" cy="${pu[1]}" r="52" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.purple}" stop-opacity=".95"/><stop offset=".6" stop-color="${C.purple}" stop-opacity=".5"/><stop offset="1" stop-color="${C.purple}" stop-opacity="0"/></radialGradient>` +
      `<clipPath id="${id}c"><path d="${loop(E.ring)}"/></clipPath><clipPath id="${id}d"><path d="${loop(E.blue)}"/></clipPath>`;
    g += `<g clip-path="url(#${id}c)"><path d="${lines}" stroke="${C.lines}" stroke-opacity=".55" stroke-width="1.1" fill="none"/><ellipse cx="${pu[0]}" cy="${pu[1]}" rx="62" ry="40" fill="url(#${id}p)"/></g>`;
    g += `<path d="${loop(E.ring)}" fill="none" stroke="${C.ring}" stroke-width="4.5"/>`;
    g += `<path d="${loop(E.blue)}" fill="url(#${id}b)"/><path d="${lines}" stroke="${C.blueLines}" stroke-opacity=".45" stroke-width=".9" fill="none" clip-path="url(#${id}d)"/><path d="${loop(E.blue)}" fill="none" stroke="${C.blueEdge}" stroke-width="2"/>`;
  } else {
    g += `<path d="${loop(E.ring)}" fill="none" stroke="${C.ring}" stroke-width="${tiny ? 12 : 7}"/><path d="${loop(E.blue)}" fill="url(#${id}b)"/>`;
  }
  g += `<path d="${loop(E.core)}" fill="url(#${id}k)"/>`;
  return { defs, body: g };
}

// ---------- The mark ----------
// tone: navy (for navy grounds), light (white or ivory) or mono (one ink, with
// ground-coloured keylines so the feather stays apart from the K).
// cssTone: the website's version, one drawing for dark and light grounds. It
// carries the K in both foils (LogoDefs defines both gradients) and CSS shows
// one (--kc-dk, --kc-lt); the gold strands and the quill take --kc-gs, --kc-q.
// Returns the drawing's defs and body and its bounds [x, y, w, h].
// withK: false draws the feather alone (the website's page-change sweep);
// angle turns the drawing about the origin, and the bounds follow it.
export function mark({ detail = 'full', tone = 'navy', ink = '#000', ground = '#fff', id = 'kcm', cssTone = false, withK = true, angle = 0 } = {}) {
  const mono = tone === 'mono', light = tone === 'light', full = detail === 'full', tiny = detail === 'tiny';
  const set = FEATHER[detail], sp = set.spacing;
  const pts = withK ? [[K.box[0], K.box[1]], [K.box[2], K.box[3]], ...EYE.outer] : [...EYE.outer, ...QUILL];
  const fills = {};
  (withK ? set.strands : set.strands.filter(onFeather)).forEach((s, i) => {
    // smaller sizes: broader strands, and fewer pale and gold ones, so the plume reads as one
    const w0 = (full ? 1.1 : 1.45) * sp * (0.5 + 0.75 * s.d) * (full ? 0.85 + 0.3 * Math.min(1, s.p.length / 6) : 1);
    const k = full ? s.k : s.k === 'pale' ? 'tealLight' : s.k === 'gold' && i % 3 ? ['green', 'tealLight'][i % 3 - 1] : s.k;
    fills[k] = (fills[k] || '') + strandPath(s.p, w0);
    pts.push(...s.p);
  });
  const ey = eye({ id: id + 'e', detail, mono, ink, ground });
  const q = quillPath(full ? 2 : tiny ? 9 : 5, full ? 6.2 : tiny ? 16 : 10, full ? 1.8 : tiny ? 8 : 4);
  let defs = ey.defs, body = '';
  if (mono) {
    const kl = full ? 3 : tiny ? 9 : 6;
    body += `<path d="${K.d}" fill="${ink}"/>`;
    body += `<path d="${Object.values(fills).join('')}" fill="${ink}" stroke="${ground}" stroke-width="${kl}" paint-order="stroke"/>`;
    body += ey.body + `<path d="${q}" fill="${ink}" stroke="${ground}" stroke-width="${kl}" paint-order="stroke"/>`;
  } else {
    const gid = id + 'g';
    // the website's K: both foils, one shown at a time (--kc-dk / --kc-lt)
    if (!withK) { /* the feather alone */ }
    else if (cssTone) body += `<path d="${K.d}" fill="url(#kc-gold)" style="display:var(--kc-dk,inline)"/><path d="${K.d}" fill="url(#kc-gold-light)" style="display:var(--kc-lt,none)"/>`;
    else { defs += goldGradient(gid, light); body += `<path d="${K.d}" fill="url(#${gid})"/>`; }
    for (const k of ORDER) {
      if (!fills[k]) continue;
      const goldish = k === 'gold' || k === 'pale';
      if (goldish && cssTone) body += `<path d="${fills[k]}" style="fill:var(--kc-gs,${colours.strands.gold})"/>`;
      else body += `<path d="${fills[k]}" fill="${goldish && light ? colours.strandGoldLight : colours.strands[k]}"/>`;
    }
    body += ey.body;
    body += cssTone ? `<path d="${q}" style="fill:var(--kc-q,${colours.quill})"/>` : `<path d="${q}" fill="${light ? colours.quillLight : colours.quill}"/>`;
  }
  if (angle) {
    const c = Math.cos((angle * Math.PI) / 180), sn = Math.sin((angle * Math.PI) / 180);
    pts.forEach((p, i) => { pts[i] = [p[0] * c - p[1] * sn, p[0] * sn + p[1] * c]; });
    body = `<g transform="rotate(${angle})">${body}</g>`;
  }
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const pad = full ? 8 : 14;
  const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad;
  return { defs, body, box: [r(x0), r(y0), r(Math.max(...xs) + pad - x0), r(Math.max(...ys) + pad - y0)] };
}

// ---------- The flags ----------
// The six countries the website offers visas for, from the open-source
// flag-icons set (MIT, scripts/logo/flags/LICENSE). They sit under the name as
// a strip of their own: they are not part of the mark.
// Kenya first, where the firm is based, then five of the countries it does visas for.
export const FLAGS = [['ke', 'Kenya'], ['ca', 'Canada'], ['us', 'United States'], ['gb', 'United Kingdom'], ['au', 'Australia'], ['in', 'India']];
const flagSrc = FLAGS.map(([c]) => readFileSync(fileURLToPath(new URL(`./flags/${c}.svg`, import.meta.url)), 'utf8'));
// A row of 3:2 flags with rounded corners, starting at x = 0, `width` wide.
// outline: a hairline round each flag, so white edges read on any ground.
export function flags({ width, gap = 0.2, outline = 'rgba(255,255,255,.35)', id = 'kcf' }) {
  const n = flagSrc.length, fw = width / (n + (n - 1) * gap), fh = (fw * 2) / 3, rx = r(fw * 0.08);
  let defs = '', body = '';
  flagSrc.forEach((src, i) => {
    const pre = `${id}${i}`;
    const inner = src.replace(/<svg[^>]*>/, '').replace('</svg>', '').replace(/\s*\n\s*/g, '')
      .replace(/id="([\w-]+)"/g, `id="${pre}-$1"`).replace(/url\(#([\w-]+)\)/g, `url(#${pre}-$1)`).replace(/href="#([\w-]+)"/g, `href="#${pre}-$1"`);
    const x = r(i * fw * (1 + gap));
    defs += `<clipPath id="${pre}c"><rect x="${x}" width="${r(fw)}" height="${r(fh)}" rx="${rx}"/></clipPath>`;
    body += `<g clip-path="url(#${pre}c)"><svg x="${x}" width="${r(fw)}" height="${r(fh)}" viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice">${inner}</svg></g>`;
    const stroke = outline.startsWith('var(') ? `style="stroke:${outline}"` : `stroke="${outline}"`;
    body += `<rect x="${r(x + fw * 0.012)}" y="${r(fw * 0.012)}" width="${r(fw * 0.976)}" height="${r(fh - fw * 0.024)}" rx="${rx}" fill="none" ${stroke} stroke-width="${r(fw * 0.024)}"/>`;
  });
  return { defs, body, w: r(width), h: r(fh) };
}
