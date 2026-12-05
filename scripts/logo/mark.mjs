// The Krish Consultancy mark, drawn in code: a gold serif K drawn for the brand
// (high-contrast, like a Roman inscription capital: a heavy stem, a hairline arm
// and a leg that sweeps out into a pointed tail), with a peacock feather (mor
// pankh: Krish, for Krishna, who wears one in his hair) laid across it. The eye
// of the feather sits on the stem; its quill runs down to the foot of the leg.
// The dark heart of the eye is a small globe drawn in gold lines: the world.
//
// Units: the K's cap height is 1000, its baseline y = 1000, y runs down.
// Used by scripts/make-logo.mjs.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const r = (n) => Math.round(n * 10) / 10;
const P = (x, y) => `${r(x)} ${r(y)}`;
// A small seeded random number generator, so every build draws the same feather.
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const rot = ([x, y], deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const norm = ([x, y]) => { const l = Math.hypot(x, y); return [x / l, y / l]; };

// ---------- The K ----------
// Stem with bracketed serifs; a hairline arm (36 wide) with its own serif; a
// leg that leaves the arm and sweeps down into a tail. All three run clockwise,
// so one path fills them as a single shape.
const xL = (y) => 742 - 0.741 * (y - 16), xR = (y) => xL(y) + 36;
const yAtL = (x) => 16 + (742 - x) / 0.741, yAtR = (x) => 16 + (778 - x) / 0.741;
const stem = 'M40 0H400V18C340 20 296 36 290 100V900C296 964 340 980 400 982V1000H40V982C100 980 144 964 150 900V100C144 36 100 20 40 18Z';
const arm = `M${P(250, yAtL(250))}L${P(xL(50), 50)}C${P(xL(34), 34)} 708 18.5 680 18H640V0H880V18C795 18.5 ${P(xR(30), 30)} ${P(xR(44), 44)}L${P(250, yAtR(250))}Z`;
const leg = 'M530 330C670 560 800 975 960 1000H745L455 420Z';
export const K = { d: stem + arm + leg, box: [40, 0, 960, 1000] };

// ---------- Colours ----------
export const colours = {
  // the K's foil, on navy and (one step deeper) on light grounds
  gold: [['0', '#f7df9c'], ['.42', '#e4ba64'], ['.68', '#d2a14b'], ['1', '#efcf83']],
  goldLight: [['0', '#d8a94e'], ['.42', '#b98a32'], ['.68', '#a37421'], ['1', '#c99a3c']],
  strands: ['#0f8a86', '#12a08f', '#1b9a6c', '#1f7fb2', '#145f99', '#2bb5a2', '#28a35f', '#0d6f7c', '#3fc4b0', '#5cc98f'],
  strandGold: '#e0b75e', strandGoldLight: '#b98a32',
  quill: '#f0d088', quillLight: '#b98a32',
  bronze: ['#e9c46e', '#b9842a'], bronzeLine: '#a8761f', green: '#2f9e6a',
  turquoise: ['#4cc9d0', '#1b8fae'], globeRim: '#2b5fb8', globe: ['#2d63bd', '#11306e', '#0b1f4a'], globeLine: '#f1d38a',
};
const stops = (list) => list.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
export const goldGradient = (id, light = false) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="980" y2="1000">${stops(light ? colours.goldLight : colours.gold)}</linearGradient>`;

// ---------- The eye ----------
// A teardrop, round end up and point down, in the eye's own coordinates.
const drop = (w, h, cy = 0) => {
  const t = cy - h * 0.42, b = cy + h * 0.58;
  return `M0 ${r(t)}C${r(w * 0.56)} ${r(t)} ${r(w * 0.52)} ${r(cy + h * 0.18)} 0 ${r(b)}C${r(-w * 0.52)} ${r(cy + h * 0.18)} ${r(-w * 0.56)} ${r(t)} 0 ${r(t)}Z`;
};

// Detail levels: full for logo files and print; small for the website (under
// about 120px tall); tiny for favicons. Smaller sizes have fewer, broader strands.
const DETAIL = {
  full: { N: 86, NF: 128, lines: true, globe: 'full' },
  small: { N: 15, NF: 22, lines: false, globe: 'small' },
  tiny: { N: 7, NF: 12, lines: false, globe: 'tiny' },
};

function eye({ H, detail, tone, id, worldDeg, ink, ground }) {
  const W = H * 0.66, mono = tone === 'mono';
  const R = H * 0.165, gcy = -H * 0.2;
  let defs = '', g = '';
  if (mono) {
    // engraved: ink and ground bands, like the rings of the eye
    g += `<path d="${drop(W, H)}" fill="${ink}" stroke="${ground}" stroke-width="${detail === 'full' ? 6 : 14}"/>`;
    g += `<path d="${drop(W * 0.8, H * 0.79, -H * 0.05)}" fill="${ground}"/>`;
    g += `<path d="${drop(W * 0.68, H * 0.64, -H * 0.085)}" fill="${ink}"/>`;
    g += `<circle cx="0" cy="${r(gcy)}" r="${r(R * 1.16)}" fill="${ground}"/><circle cx="0" cy="${r(gcy)}" r="${r(R)}" fill="${ink}"/>`;
  } else {
    defs += `<radialGradient id="${id}-b" cx="0" cy="${r(-H * 0.12)}" r="${r(H * 0.62)}" gradientUnits="userSpaceOnUse"><stop offset=".55" stop-color="${colours.bronze[0]}"/><stop offset="1" stop-color="${colours.bronze[1]}"/></radialGradient>` +
      `<radialGradient id="${id}-t" cx="0" cy="${r(-H * 0.2)}" r="${r(H * 0.42)}" gradientUnits="userSpaceOnUse"><stop offset=".3" stop-color="${colours.turquoise[0]}"/><stop offset="1" stop-color="${colours.turquoise[1]}"/></radialGradient>` +
      `<radialGradient id="${id}-k" cx="${r(-H * 0.04)}" cy="${r(gcy)}" r="${r(H * 0.2)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${colours.globe[0]}"/><stop offset=".75" stop-color="${colours.globe[1]}"/><stop offset="1" stop-color="${colours.globe[2]}"/></radialGradient>`;
    g += `<path d="${drop(W, H)}" fill="url(#${id}-b)"/>`;
    if (DETAIL[detail].lines) {
      // fine radial lines engraved in the bronze ring
      defs += `<clipPath id="${id}-c"><path d="${drop(W, H)}"/></clipPath>`;
      const rand = rng(7);
      let d = '';
      for (let i = 0; i < 64; i++) {
        const p0 = rot([0, -1], (i / 64) * 360), len = H * (0.34 + 0.06 * rand());
        d += `M${P(p0[0] * H * 0.2, -H * 0.1 + p0[1] * H * 0.2)}L${P(p0[0] * len * 0.62, -H * 0.06 + p0[1] * len)}`;
      }
      g += `<path d="${d}" stroke="${colours.bronzeLine}" stroke-width="1.6" stroke-opacity=".5" fill="none" clip-path="url(#${id}-c)"/>`;
    }
    g += `<path d="${drop(W * 0.8, H * 0.79, -H * 0.05)}" fill="${colours.green}"/>`;
    g += `<path d="${drop(W * 0.68, H * 0.64, -H * 0.085)}" fill="url(#${id}-t)"/>`;
    g += `<circle cx="0" cy="${r(gcy)}" r="${r(R * 1.16)}" fill="${colours.globeRim}"/><circle cx="0" cy="${r(gcy)}" r="${r(R)}" fill="url(#${id}-k)"/>`;
  }
  // the globe: meridians and parallels in gold, its axis tilted 18 degrees
  const level = DETAIL[detail].globe;
  const sw = { full: 3.2, small: 5.5, tiny: 8 }[level];
  defs += `<clipPath id="${id}-g"><circle cx="0" cy="${r(gcy)}" r="${r(R)}"/></clipPath>`;
  g += `<g clip-path="url(#${id}-g)" transform="rotate(${r(-worldDeg - 18)} 0 ${r(gcy)})" fill="none" stroke="${mono ? ground : colours.globeLine}" stroke-width="${sw}">` +
    `<ellipse cx="0" cy="${r(gcy)}" rx="${r(R * 0.42)}" ry="${r(R)}"/>` + (level === 'full' ? `<ellipse cx="0" cy="${r(gcy)}" rx="${r(R * 0.82)}" ry="${r(R)}"/>` : '') +
    `<path d="M${r(-R)} ${r(gcy)}H${r(R)}` + (level !== 'tiny' ? `M0 ${r(gcy - R)}V${r(gcy + R)}` : '') + (level === 'full' ? `M${r(-R)} ${r(gcy - R * 0.5)}H${r(R)}M${r(-R)} ${r(gcy + R * 0.5)}H${r(R)}` : '') + `"/></g>`;
  return { defs, body: g, W };
}

// A tapered strand from p (w wide) to a point at tip, along a cubic.
function strand(p, c1, c2, tip, w) {
  const t = norm([c1[0] - p[0], c1[1] - p[1]]), n = [-t[1], t[0]];
  const tt = norm([tip[0] - c2[0], tip[1] - c2[1]]), nt = [-tt[1], tt[0]];
  return `M${P(...add(p, n, w / 2))}C${P(...add(c1, n, w * 0.42))} ${P(...add(c2, nt, w * 0.16))} ${P(...tip)}C${P(...add(c2, nt, -w * 0.16))} ${P(...add(c1, n, -w * 0.42))} ${P(...add(p, n, -w / 2))}Z`;
}

// ---------- The mark ----------
// tone: navy (for navy grounds), light (white or ivory) or mono (one ink, with
// ground-coloured keylines so the feather stays apart from the K).
// cssTone: the website's version, one drawing for dark and light grounds. It
// carries the K in both foils (LogoDefs defines both gradients) and CSS shows
// one (--kc-dk, --kc-lt); the gold strands and the quill take --kc-gs, --kc-q.
// Returns the drawing's defs and body and its bounds [x, y, w, h].
export function mark({ detail = 'full', tone = 'navy', ink = '#000', ground = '#fff', id = 'kcm', cssTone = false } = {}) {
  const D = DETAIL[detail], mono = tone === 'mono', light = tone === 'light';
  const E = [170, 432], B = [805, 962], H = detail === 'tiny' ? 360 : 320;
  const a = norm([B[0] - E[0], B[1] - E[1]]);
  const deg = (Math.atan2(a[1], a[0]) * 180) / Math.PI - 90; // the eye's +y points down the quill
  const L = (p) => add(E, rot(p, deg));
  const ey = eye({ H, detail, tone, id: id + 'e', worldDeg: deg, ink, ground });
  const P0 = L([0, H * 0.58 - 6]);
  // the quill: from the point of the eye to the foot of the leg, bowed a little up
  const n = [a[1], -a[0]];
  const M = add([(P0[0] + B[0]) / 2, (P0[1] + B[1]) / 2], n, 34);
  const q = (u) => [(1 - u) ** 2 * P0[0] + 2 * u * (1 - u) * M[0] + u * u * B[0], (1 - u) ** 2 * P0[1] + 2 * u * (1 - u) * M[1] + u * u * B[1]];
  const dq = (u) => [2 * (1 - u) * (M[0] - P0[0]) + 2 * u * (B[0] - M[0]), 2 * (1 - u) * (M[1] - P0[1]) + 2 * u * (B[1] - M[1])];
  const rand = rng(3);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const fills = {};
  const pts = [[K.box[0], K.box[1]], [K.box[2], K.box[3]], add(E, [-H * 0.62, -H * 0.62]), add(E, [H * 0.62, H * 0.62])];
  const push = (col, p, c1, c2, tip, w) => { fills[col] = (fills[col] || '') + strand(p, c1, c2, tip, w); pts.push(p, tip); };
  const GOLD = 'gold';
  const big = detail === 'full';
  // strands along the quill, longest under the eye: they leave the quill
  // pointing toward the eye and curl outward and back at their tips
  for (let i = 0; i < D.N; i++) {
    for (const side of [1, -1]) {
      const u = 0.03 + (0.95 * (i + rand() * 0.6)) / D.N;
      const p = q(u), t = norm(dq(u)).map((v) => -v);
      const len = (270 * Math.pow(1 - u, 0.7) + 40) * (0.75 + 0.35 * rand()) * (big ? 1 : 1.05);
      const a0 = (big ? 30 + 18 * rand() : 34) * side;
      const beta = (big ? 38 + 40 * rand() : 48) * side;
      const h = (k) => rot(t, -(a0 + beta * k));
      const tip = add(add(add(p, h(0), len / 3), h(0.5), len / 3), h(1), len / 3);
      const w = big ? (8 + 7 * rand()) * (1.15 - u * 0.5) : detail === 'small' ? 20 : 30;
      push(pick(colours.strands), p, add(p, h(0), len * 0.38), add(tip, h(1), -len * 0.36), tip, w);
    }
  }
  // the eye's fringe: strands radiating from round its top
  for (let i = 0; i < D.NF; i++) {
    const ang = -150 + (300 * (i + rand() * 0.5)) / D.NF;
    const dir = rot([0, -1], ang);
    const s0 = [dir[0] * ey.W * 0.3, -H * 0.1 + dir[1] * H * 0.3];
    const len = (big ? 110 + 90 * rand() : detail === 'small' ? 100 : 96) * (Math.abs(ang) > 115 ? 0.8 : 1);
    const d1 = rot(dir, (ang > 0 ? 1 : -1) * (big ? 8 + 18 * rand() : 14));
    const tip = [s0[0] + d1[0] * len, s0[1] + d1[1] * len];
    const c1 = [s0[0] + dir[0] * len * 0.35, s0[1] + dir[1] * len * 0.35];
    const c2 = [s0[0] + (dir[0] + d1[0]) * len * 0.33, s0[1] + (dir[1] + d1[1]) * len * 0.33];
    const col = rand() < 0.2 ? GOLD : pick(colours.strands);
    push(col, L(s0), L(c1), L(c2), L(tip), big ? 6 + 5 * rand() : detail === 'small' ? 16 : 26);
  }
  let defs = ey.defs, body = '';
  if (mono) {
    const kl = big ? 3.5 : detail === 'small' ? 7 : 10;
    body += `<path d="${K.d}" fill="${ink}"/>`;
    body += `<path d="${Object.values(fills).join('')}" fill="${ink}" stroke="${ground}" stroke-width="${kl}" paint-order="stroke"/>`;
    body += `<path d="M${P(...P0)}Q${P(...M)} ${P(...B)}" stroke="${ground}" stroke-width="${(big ? 6 : 12) + 2 * kl}" stroke-linecap="round" fill="none"/>`;
    body += `<path d="M${P(...P0)}Q${P(...M)} ${P(...B)}" stroke="${ink}" stroke-width="${big ? 6 : 12}" stroke-linecap="round" fill="none"/>`;
  } else {
    const gid = id + 'g';
    // the website's K: both foils, one shown at a time (--kc-dk / --kc-lt)
    if (cssTone) body += `<path d="${K.d}" fill="url(#kc-gold)" style="display:var(--kc-dk,inline)"/><path d="${K.d}" fill="url(#kc-gold-light)" style="display:var(--kc-lt,none)"/>`;
    else { defs += goldGradient(gid, light); body += `<path d="${K.d}" fill="url(#${gid})"/>`; }
    for (const [col, d] of Object.entries(fills)) {
      if (col === GOLD) body += cssTone ? `<path d="${d}" style="fill:var(--kc-gs,${colours.strandGold})"/>` : `<path d="${d}" fill="${light ? colours.strandGoldLight : colours.strandGold}"/>`;
      else body += `<path d="${d}" fill="${col}"/>`;
    }
    const qc = cssTone ? `style="stroke:var(--kc-q,${colours.quill})"` : `stroke="${light ? colours.quillLight : colours.quill}"`;
    body += `<path d="M${P(...P0)}Q${P(...M)} ${P(...B)}" ${qc} stroke-width="${big ? 6 : detail === 'small' ? 12 : 18}" stroke-linecap="round" fill="none"/>`;
  }
  body += `<g transform="translate(${P(...E)}) rotate(${r(deg)})">${ey.body}</g>`;
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const pad = big ? 6 : 12;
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
