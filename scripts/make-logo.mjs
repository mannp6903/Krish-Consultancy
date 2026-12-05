// Builds every Krish Consultancy logo file from one drawing.
//
// The logo: the name is the feather. "Krish Consultancy" in Plus Jakarta Sans,
// the site's headline face, is the vane of one peacock feather (mor pankh:
// Krish, for Krishna, who wears one in his hair). Its quill runs through every
// letter, rising a little like a plane after takeoff: above it the letters take
// the vane's light green, below it the deep green. The gold tip of the quill
// comes in before the K and the eye of the feather closes the name after the y.
// NAIROBI · WORLDWIDE sits underneath. The square mark for small spaces is the
// K with the eye in its open side. The lettering is outlined
// (scripts/logo/type.json), so no file needs a web font.
//
//   node scripts/make-logo.mjs
//
// Writes public/brand/* (the logo files and the brand sheet), src/data/logo.json
// (the drawings for the site's BrandLogo and BrandMark), the favicons, the app
// icons and the share image (public/og.jpg).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
// One decimal is a hundredth of a pixel in the header and still crisp in print.
const trim = (d) => d.replace(/-?\d+\.\d+/g, (m) => String(Math.round(+m * 10) / 10));
const type = JSON.parse(readFileSync(root('scripts/logo/type.json'), 'utf8'), (k, v) => (k === 'd' && typeof v === 'string' ? trim(v) : v));
const N = type.name; // cap height 100: every measurement below is in these units

export const palette = {
  navy: '#0b2940', gold: '#e2b65c', ivory: '#f6f2ea', mist: '#c4d1de', slate: '#3f5165',
  stamp: '#9b2f2f',
  // the vane: light and deep green on navy; one step deeper each on light grounds
  plume: '#5fd3bd', plumeDeep: '#1f9e7d', vane: '#0f5d4f',
  // the eye
  bronze: '#c9952f', teal: '#0b7a77', aqua: '#2bb3a5', core: '#13315c',
};
const r = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;

// ---------- The feather's parts ----------
// A rounded teardrop centred on (0, cy), w wide and h tall, its point at the bottom.
function drop(cy, w, h, sharp = 0.55) {
  const t = cy - h * 0.5, b = cy + h * 0.5, x = w / 2, k = 0.56, m = cy - h * 0.12;
  return `M0 ${r(b)}C${r(-x * sharp)} ${r(b - h * 0.18)} ${r(-x)} ${r(m + h * 0.2)} ${r(-x)} ${r(m)}C${r(-x)} ${r(t + h * 0.08)} ${r(-x * k)} ${r(t)} 0 ${r(t)}` +
    `C${r(x * k)} ${r(t)} ${r(x)} ${r(t + h * 0.08)} ${r(x)} ${r(m)}C${r(x)} ${r(m + h * 0.2)} ${r(x * sharp)} ${r(b - h * 0.18)} 0 ${r(b)}Z`;
}
// The eye, drawn upright (point down) on a base 80 units tall, then scaled to h.
// Large: four rings. Small: three, the outer one gold on navy so it carries.
function eyeRings(h, small, tone) {
  const s = h / 80;
  const rings = small
    ? [[0, 60, 80, 0.62, tone === 'light' ? 'bronze' : 'gold'], [-3, 40, 54, 0.64, 'aqua'], [-6, 20, 28, 0.7, 'core']]
    : [[0, 60, 80, 0.62, 'bronze'], [-2, 45, 60, 0.62, 'teal'], [-4, 31, 42, 0.64, 'aqua'], [-6, 17, 24, 0.7, 'core']];
  return rings.map(([cy, w, hh, sh, c]) => ({ d: drop(cy * s, w * s, hh * s, sh), c }));
}
const eyeSvg = (rings, tone, ink) => tone === 'mono'
  ? `<path d="${rings.map((e) => e.d).join('')}" fill="${ink}" fill-rule="evenodd"/>`
  : rings.map((e) => `<path d="${e.d}" fill="${palette[e.c]}"/>`).join('');
// The gold tip of the quill: a long wedge, its point away from the letters.
const calamus = (x0, x1, y0, y1, half) => `M${r(x0)} ${r(y0)}L${r(x1)} ${r(y1 - half)}L${r(x1)} ${r(y1 + half)}Z`;
const colours = (tone) => tone === 'light' ? { top: palette.plumeDeep, bottom: palette.vane, barb: '#fff', quill: palette.bronze }
  : { top: palette.plume, bottom: palette.plumeDeep, barb: palette.navy, quill: palette.gold };

// Rotated and translated copies of a path's points, for bounds.
const pointsOf = (d, { tx = 0, ty = 0, deg = 0 } = {}) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const n = d.match(/-?\d+(\.\d+)?/g).map(Number), pts = [];
  for (let i = 0; i + 1 < n.length; i += 2) pts.push([tx + n[i] * c - n[i + 1] * s, ty + n[i] * s + n[i + 1] * c]);
  return pts;
};
const boxOf = (pts, pad) => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return [r(Math.min(...xs) - pad), r(Math.min(...ys) - pad), r(Math.max(...xs) - Math.min(...xs) + 2 * pad), r(Math.max(...ys) - Math.min(...ys) + 2 * pad)];
};
const square = ([x, y, w, h], pad = 0) => { const s = Math.max(w, h); return [r(x - (s - w) / 2 - pad), r(y - (s - h) / 2 - pad), r(s + 2 * pad), r(s + 2 * pad)]; };

// ---------- The wordmark ----------
// The quill's line: 70 units down at the start, 57 at the end, so it climbs.
const Q = { x0: -34, y0: 70, x1: 1150, y1: 57 };
const qy = (x) => Q.y0 + ((Q.y1 - Q.y0) * (x - Q.x0)) / (Q.x1 - Q.x0);
const qDeg = (Math.atan2(Q.y1 - Q.y0, Q.x1 - Q.x0) * 180) / Math.PI;
const tipStart = Q.x0 - 26, tipEnd = N.inkLeft - 2.9;
const eyeAt = { x: Q.x1 + 6, y: qy(Q.x1 + 6), deg: 90 + qDeg };
const EYE_H = { full: 118, small: 128 };

// small: for the website and anything under about 60px tall. No barbs, a
// heavier quill tip and a bigger eye with three rings.
// letters: an id of the name's outline drawn elsewhere on the page, to reuse it
// with <use> rather than repeat it (the website draws two tones of the name).
function word({ small = false, tone = 'navy', ink = '#000', id = 'kc', letters } = {}) {
  const L = (attrs = '') => letters ? `<use href="#${letters}"${attrs}/>` : `<path d="${N.d}"${attrs}/>`;
  const eye = `<g transform="translate(${r(eyeAt.x)} ${r(eyeAt.y)}) rotate(${r2(eyeAt.deg)})">${eyeSvg(eyeRings(small ? EYE_H.small : EYE_H.full, small, tone), tone, ink)}</g>`;
  const tip = calamus(tipStart, tipEnd, qy(tipStart), qy(tipEnd), small ? 3.4 : 2.4);
  if (tone === 'mono') return `<path d="${N.d}${tip}" fill="${ink}"/>${eye}`;
  const c = colours(tone);
  const above = `M-200 -60L1400 -60L1400 ${r(qy(1400))}L-200 ${r(qy(-200))}Z`;
  let barbs = '';
  if (!small) {
    let d = '';
    for (let x = Q.x0 + 30; x < Q.x1; x += 7) d += `M${r(x)} ${r(qy(x))}q14-6 30-46M${r(x)} ${r(qy(x))}q14 6 30 46`;
    barbs = `<clipPath id="${id}-letters">${L()}</clipPath><path d="${d}" clip-path="url(#${id}-letters)" stroke="${c.barb}" stroke-opacity="${tone === 'light' ? 0.3 : 0.22}" stroke-width="1.2" fill="none"/>`;
  }
  return `<clipPath id="${id}-above"><path d="${above}"/></clipPath>${L(` fill="${c.bottom}"`)}${L(` fill="${c.top}" clip-path="url(#${id}-above)"`)}` +
    `${barbs}<path d="${tip}" fill="${c.quill}"/>${eye}`;
}
const wordPts = (small) => [
  [N.inkLeft, N.top], [N.inkRight, N.bottom], [tipStart, qy(tipStart)],
  ...eyeRings(small ? EYE_H.small : EYE_H.full, small).flatMap((e) => pointsOf(e.d, { tx: eyeAt.x, ty: eyeAt.y, deg: eyeAt.deg })),
];
const wordBox = { full: boxOf(wordPts(false), 3), small: boxOf(wordPts(true), 3) };

// ---------- The mark: the K, with the eye of the feather in its open side ----------
// The quill comes in at the height of the eye, so tip, K and eye read as one feather.
const KB = N.K.box; // [8.86, 0, 90.74, 100]
const M = { y: 43, eyeX: 60, eyeH: 56, tip0: -22 };
const markEye = { x: M.eyeX + M.eyeH / 2, y: M.y, deg: 90 };
function mark({ small = false, tone = 'navy', ink = '#000', id = 'kcm' } = {}) {
  const eye = `<g transform="translate(${r(markEye.x)} ${r(markEye.y)}) rotate(90)">${eyeSvg(eyeRings(M.eyeH, small, tone), tone, ink)}</g>`;
  const tip = calamus(M.tip0, KB[0] - 2.9, M.y, M.y, small ? 3.6 : 2.6);
  if (tone === 'mono') return `<path d="${N.K.d}${tip}" fill="${ink}"/>${eye}`;
  const c = colours(tone);
  return `<clipPath id="${id}-above"><path d="M-40 -40H160V${M.y}H-40Z"/></clipPath><path d="${N.K.d}" fill="${c.bottom}"/><path d="${N.K.d}" fill="${c.top}" clip-path="url(#${id}-above)"/>` +
    `<path d="${tip}" fill="${c.quill}"/>${eye}`;
}
const markPts = [[M.tip0, M.y], [KB[0], KB[1]], [KB[2], KB[3]], ...eyeRings(M.eyeH, true).flatMap((e) => pointsOf(e.d, { tx: markEye.x, ty: markEye.y, deg: 90 }))];
const markBox = boxOf(markPts, 3);
const markCx = markBox[0] + markBox[2] / 2, markCy = markBox[1] + markBox[3] / 2;
const markReach = Math.max(...markPts.map(([x, y]) => Math.hypot(x - markCx, y - markCy)));

// ---------- The lockup: the wordmark, NAIROBI · WORLDWIDE under it ----------
// The line starts under the K, 32 units below the baseline.
const SUB_TOP = 132;
const subX = r(N.inkLeft - type.sub.inkLeft);
const lockupBox = boxOf([...wordPts(false), [subX + type.sub.inkRight, SUB_TOP + type.sub.cap]], 6);
const subColour = { navy: palette.mist, light: palette.slate, mono: '#000' };
const lockup = (tone, id = 'kc') => word({ tone, id }) + `<path transform="translate(${subX} ${SUB_TOP})" d="${type.sub.d}" fill="${subColour[tone]}"/>`;

// ---------- The seal ----------
// KRISH CONSULTANCY over the top, NAIROBI · WORLDWIDE upright along the bottom,
// the mark in the middle.
function seal({ ink = palette.gold, tone = 'navy', id = 'kcs' } = {}) {
  const C = 200, cap = type.ringCap, mid = 163;
  const arc = (glyphs, bottom) => {
    const last = glyphs[glyphs.length - 1];
    const W = last.x + last.adv;
    return glyphs.filter((g) => g.d).map((g) => {
      const off = g.x + g.adv / 2 - W / 2;
      const deg = r2(((bottom ? -off : off) / mid) * (180 / Math.PI));
      const y = bottom ? C + 174 - cap : C - 152 - cap;
      return `<path transform="rotate(${deg} ${C} ${C}) translate(${r2(C - g.x - g.adv / 2)} ${r2(y)})" d="${g.d}"/>`;
    }).join('');
  };
  const s = r2(112 / markReach);
  return `<g fill="none" stroke="${ink}"><circle cx="${C}" cy="${C}" r="192" stroke-width="5"/><circle cx="${C}" cy="${C}" r="183.5" stroke-width="1.4"/>` +
    `<circle cx="${C}" cy="${C}" r="141" stroke-width="1.4"/><circle cx="${C}" cy="${C}" r="134.5" stroke-width="4"/></g>` +
    `<g fill="${ink}">${arc(type.sealTop, false)}${arc(type.sealBottom, true)}` +
    `<path d="M${C - mid - 4} ${C}l4-4 4 4-4 4ZM${C + mid - 4} ${C}l4-4 4 4-4 4Z"/></g>` +
    `<g transform="translate(${r2(C - markCx * s)} ${r2(C - markCy * s)}) scale(${s})">${mark({ tone, ink, id })}</g>`;
}

const svg = (viewBox, body, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.join(' ')}"${extra}>${body}</svg>\n`;
const titled = (t, body) => `<title>${t}</title>${body}`;

// ---------- Files ----------
const brand = root('public/brand/');
rmSync(brand, { recursive: true, force: true });
mkdirSync(brand, { recursive: true });
const NAME = 'Krish Consultancy, Nairobi, worldwide';
const markSq = square(markBox, 4);
const files = {
  'krish-logo-on-navy.svg': svg(lockupBox, titled(NAME, lockup('navy'))),
  'krish-logo-on-light.svg': svg(lockupBox, titled(NAME, lockup('light'))),
  'krish-logo-mono.svg': svg(lockupBox, titled(NAME, lockup('mono'))),
  'krish-wordmark-on-navy.svg': svg(wordBox.full, titled('Krish Consultancy', word())),
  'krish-wordmark-on-light.svg': svg(wordBox.full, titled('Krish Consultancy', word({ tone: 'light' }))),
  'krish-mark.svg': svg(markSq, titled('Krish Consultancy', mark())),
  'krish-mark-light.svg': svg(markSq, titled('Krish Consultancy', mark({ tone: 'light' }))),
  'krish-mark-mono.svg': svg(markSq, titled('Krish Consultancy', mark({ tone: 'mono' }))),
  'krish-seal-gold.svg': svg([0, 0, 400, 400], titled(NAME, seal({ ink: palette.gold }))),
  'krish-seal-navy.svg': svg([0, 0, 400, 400], titled(NAME, seal({ ink: palette.navy, tone: 'light' }))),
  'krish-seal-stamp.svg': svg([0, 0, 400, 400], titled(NAME, seal({ ink: palette.stamp, tone: 'mono' }))),
};

// App icon: the small mark on a navy square.
const appBox = square(markBox, 20);
const icon = (rounded, box = appBox) => svg(box,
  `<rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}"${rounded ? ` rx="${r(box[2] * 0.22)}"` : ''} fill="${palette.navy}"/>` +
  mark({ small: true }));
files['krish-icon.svg'] = icon(true);
for (const [name, body] of Object.entries(files)) writeFileSync(brand + name, body);

// The drawings for the site (LogoDefs draws each once per page; BrandLogo and
// BrandMark <use> them). Their clip path ids are unique on the page; the two
// tones of the name share one outline (letters, drawn as #kc-letters). kLeft: where
// the K starts, as a share of the wordmark's height, so NAIROBI · WORLDWIDE can
// line up under it.
mkdirSync(root('src/data'), { recursive: true });
writeFileSync(root('src/data/logo.json'), JSON.stringify({
  word: {
    viewBox: wordBox.small.join(' '), kLeft: r2((N.inkLeft - wordBox.small[0]) / wordBox.small[3]),
    letters: N.d, body: word({ small: true, id: 'kc-w', letters: 'kc-letters' }), light: word({ small: true, tone: 'light', id: 'kc-wl', letters: 'kc-letters' }),
  },
  mark: { viewBox: markBox.join(' '), body: mark({ small: true, id: 'kc-m' }) },
}) + '\n');

// ---------- Raster icons ----------
const png = (svgText, size) => sharp(Buffer.from(svgText), { density: 72 * Math.max(1, size / 64) }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
const pub = (p) => root(`public/${p}`);
writeFileSync(pub('favicon-32.png'), await png(icon(true), 32));
writeFileSync(pub('apple-touch-icon.png'), await png(icon(false), 180)); // iOS rounds the corners itself
writeFileSync(pub('icon-512.png'), await png(icon(false), 512));
for (const s of ['navy', 'light']) {
  writeFileSync(brand + `krish-logo-on-${s}-1600.png`, await sharp(Buffer.from(files[`krish-logo-on-${s}.svg`]), { density: 72 * 3 }).resize({ width: 1600 }).png({ compressionLevel: 9 }).toBuffer());
}

// favicon.ico: PNG images inside an ICO container (16, 32, 48).
const sizes = [16, 32, 48];
// At 16px the mark fills more of the square, so the eye still shows.
const icon16 = icon(true, square(markBox, 6));
const pngs = await Promise.all(sizes.map((s) => png(s === 16 ? icon16 : icon(true), s)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((s, i) => {
  const e = 6 + 16 * i;
  head.writeUInt8(s, e); head.writeUInt8(s, e + 1); head.writeUInt8(0, e + 2); head.writeUInt8(0, e + 3);
  head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
  head.writeUInt32LE(pngs[i].length, e + 8); head.writeUInt32LE(offset, e + 12);
  offset += pngs[i].length;
});
writeFileSync(pub('favicon.ico'), Buffer.concat([head, ...pngs]));

// ---------- Share image (1200 x 630) ----------
// The photo on the right, faded into navy; the logo, the home page's headline
// and the seal pressed on like a stamp; a guilloché rosette behind the type.
function rosette(cx, cy, R) {
  const TAU = Math.PI * 2, out = [];
  const path = (f) => {
    let d = '';
    for (let k = 0; k <= 720; k++) { const [x, y] = f((k / 720) * TAU); d += `${k ? 'L' : 'M'}${r2(cx + x)} ${r2(cy + y)}`; }
    return d;
  };
  for (let i = 0; i < 36; i++) {
    const ph = (i / 36) * TAU / 12;
    out.push(path((t) => { const q = R * (0.83 + 0.075 * Math.sin(12 * t + ph * 12) + 0.03 * Math.sin(36 * t - ph * 30)); return [q * Math.cos(t), q * Math.sin(t)]; }));
  }
  for (let i = 0; i < 18; i++) {
    const ph = (i / 18) * TAU / 9;
    out.push(path((t) => { const q = R * (0.56 + 0.1 * Math.cos(9 * t + ph * 9) * Math.cos(3 * t)); const a = t + 0.06 * Math.sin(18 * t + ph); return [q * Math.cos(a), q * Math.sin(a)]; }));
  }
  for (let i = 0; i < 16; i++) {
    const ph = (i / 16) * TAU;
    out.push(path((t) => { const q = R * (0.31 + 0.065 * Math.sin(10 * t + ph)); return [q * Math.cos(t), q * Math.sin(t)]; }));
  }
  return `<path d="${out.join('')}" fill="none" stroke="${palette.gold}" stroke-opacity=".085" stroke-width=".9"/>`;
}

const W = 1200, H = 630;
const lockW = 500, lockScale = lockW / lockupBox[2];
const og = type.og;
const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><linearGradient id="fade" x1="0" x2="1"><stop offset="0.4" stop-color="${palette.navy}"/><stop offset="0.72" stop-color="${palette.navy}" stop-opacity="0.35"/><stop offset="1" stop-color="${palette.navy}" stop-opacity="0"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#fade)"/>
${rosette(250, 470, 420)}
<g transform="translate(${r(76 - lockupBox[0] * lockScale)} ${r(70 - lockupBox[1] * lockScale)}) scale(${r2(lockScale * 1000) / 1000})">${lockup('navy', 'og')}</g>
<g transform="translate(76 268)" fill="${palette.ivory}">${og.lines.map((ln, i) => `<g transform="translate(0 ${r2(i * og.lead)})">${ln.map((run) => `<path transform="translate(${run.x} 0)" d="${run.d}"${run.gold ? ` fill="${palette.gold}"` : ''}/>`).join('')}</g>`).join('')}</g>
<g transform="translate(1004 456) rotate(-12) translate(-104 -104) scale(0.52)" opacity="0.94">${seal({ ink: palette.gold, tone: 'mono', id: 'og-seal' })}</g>
</svg>`;
const photo = await sharp(root('public/images/hero-plane-1200.webp')).resize(780, H, { fit: 'cover', position: 'right' }).toBuffer();
await sharp({ create: { width: W, height: H, channels: 3, background: palette.navy } })
  .composite([{ input: photo, left: W - 780, top: 0 }, { input: Buffer.from(ogSvg), left: 0, top: 0 }])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(pub('og.jpg'));

// ---------- Brand sheet (public/brand/index.html) ----------
// One page with the idea, how it is built, every file to download, the colours
// and the rules. Not linked from the site's menus and not indexed.
let uid = 0;
// Inline a file into the page, with its clip path ids made unique on the page.
const inline = (file, attrs = 'aria-hidden="true"') => {
  const n = ++uid;
  return files[file].replace(/<title>.*?<\/title>/, '').replace('<svg ', `<svg ${attrs} `).replace(/(id="|url\(#)([\w-]+)/g, `$1$2-${n}`);
};
// How the wordmark is built: the quill's line drawn through the letters.
const guide = `stroke="${palette.stamp}" stroke-width="2" fill="none"`;
const label = (x, y, t, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="ui-monospace, Menlo, monospace" font-size="21" letter-spacing="1.6" fill="${palette.stamp}">${t}</text>`;
const tick = (x, y, len) => `<path d="M${r(x)} ${r(y)}v${len}" ${guide}/>`;
const conBox = [-90, -84, 1350, 336];
const construction = svg(conBox,
  word({ tone: 'light', id: 'con' }) +
  `<path d="M${tipStart} ${r(qy(tipStart))}L${r(eyeAt.x + 70)} ${r(qy(eyeAt.x + 70))}" ${guide} stroke-dasharray="7 6"/>` +
  `<path d="M${r(eyeAt.x + 70)} ${r(qy(eyeAt.x + 70))}H${r(eyeAt.x + 110)}" ${guide} stroke-dasharray="3 5"/>` +
  tick(tipStart + 14, qy(tipStart + 14) + 8, 58) + label(tipStart, 160, 'GOLD QUILL TIP') +
  tick(eyeAt.x, eyeAt.y - 50, -16) + label(eyeAt.x + 34, -46, 'THE EYE OF THE FEATHER', 'end') +
  tick(400, 6, -22) + label(400, -30, 'LIGHT GREEN ABOVE THE QUILL', 'middle') +
  tick(640, 104, 40) + label(640, 172, 'DEEP GREEN BELOW IT', 'middle') +
  label(1260, 236, 'THE QUILL RISES FROM K TO Y, LIKE A PLANE CLIMBING AFTER TAKEOFF', 'end'),
  ' role="img" aria-label="How the logo is built: one peacock feather runs through the name. Its quill rises through every letter, light green above and deep green below, from a gold quill tip before the K to the eye of the feather after the y."');
const tile = (file, bg, name, extra = '') => `<figure class="tile" style="background:${bg}"><div class="tile__art">${inline(file)}</div><figcaption><span>${name}</span><a href="${file}" download>SVG</a>${extra}</figcaption></figure>`;
const sw = (name, hex, note, light = false) => `<li style="--c:${hex}"><span class="chip${light ? ' chip--light' : ''}"></span><b>${name}</b><code>${hex}</code><small>${note}</small></li>`;
const sheet = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Krish Consultancy logo and brand files</title>
<meta name="description" content="The Krish Consultancy logo: one peacock feather running through the name, its colours, its type, and every logo file to download.">
<meta name="robots" content="noindex"><link rel="icon" href="../favicon.ico" sizes="any">
<style>
:root{--navy:${palette.navy};--gold:${palette.gold};--ivory:${palette.ivory};--ink:#14212b}
*{box-sizing:border-box}body{margin:0;background:var(--ivory);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
.wrap{max-width:1120px;margin:0 auto;padding:0 28px}
header{background:var(--navy);padding:72px 0 64px}
header h1{margin:0}header svg{display:block;height:auto;width:min(680px,100%)}
header p{color:#c4d1de;max-width:56ch;margin:28px 0 0;font-size:1.1rem}
h2{font:600 .78rem/1 ui-monospace,Menlo,monospace;letter-spacing:.22em;text-transform:uppercase;color:#7a5813;margin:0 0 18px}
section{padding:64px 0;border-bottom:1px solid #d9d2c3}
.con svg{width:100%;height:auto;background:#fff;border-radius:14px;margin-bottom:36px}
.con ol{margin:0;padding-left:1.2em;columns:2 300px;column-gap:48px}.con li{margin:0 0 .8em;break-inside:avoid}
.grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.tile{margin:0;border-radius:14px;overflow:hidden;border:1px solid #0001}
.tile__art{height:210px;display:grid;place-items:center;padding:26px}.tile__art svg{max-width:100%;max-height:100%;width:auto;height:auto}
.tile figcaption{display:flex;gap:12px;align-items:center;background:#fff;padding:10px 14px;font-size:.88rem}
.tile figcaption span{margin-right:auto}.tile a{color:var(--navy);font-weight:600}
.swatches{list-style:none;padding:0;margin:0;display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
.swatches li{display:grid;grid-template-columns:44px 1fr;column-gap:12px;align-items:center}
.chip{grid-row:span 3;width:44px;height:44px;border-radius:50%;background:var(--c)}.chip--light{box-shadow:inset 0 0 0 1px #0002}
.swatches code{font-size:.85rem}.swatches small{color:#3f5165}
.rules{display:grid;gap:24px}@media(min-width:860px){.rules{grid-template-columns:repeat(3,1fr)}}
.rules h3{margin:0 0 6px;font-size:1rem}.rules p{margin:0;color:#3b4852}
.sizes{display:flex;gap:28px;align-items:end;flex-wrap:wrap;background:var(--navy);padding:28px;border-radius:14px}
.sizes img{display:block}.sizes span{display:block;color:#c4d1de;font-size:.75rem;margin-top:6px;text-align:center}
footer{padding:40px 0 64px;color:#3f5165;font-size:.9rem}footer a{color:var(--navy)}
</style></head><body>
<header><div class="wrap"><h1>${inline('krish-logo-on-navy.svg', `role="img" aria-label="${NAME}"`)}</h1>
<p>One peacock feather runs through the name: the letters are its vane, the gold tip of its quill comes in before the K and its eye closes the name after the y.</p></div></header>
<main>
<section><div class="wrap con"><h2>The idea</h2>${construction}<ol>
<li><b>Krish, for Krishna.</b> The peacock feather (mor pankh) he wears in his hair is the brand's oldest sign, and the old logo's too.</li>
<li><b>The name is the feather.</b> Every letter is part of the same feather. Its quill runs through all of them: above it the letters take the vane's light green, below it the deep green, as on a real feather.</li>
<li><b>Cleared for takeoff.</b> The quill climbs a little from the K to the y, like a plane climbing away from the runway. It carries the tagline: your dreams are cleared for takeoff.</li>
<li><b>From Nairobi, for the world.</b> The name is set in Plus Jakarta Sans, the site's headline face, with NAIROBI · WORLDWIDE underneath. Where only a square fits, the mark is the K with the eye of the feather in its open side.</li></ol></div></section>
<section><div class="wrap"><h2>Logo files</h2><div class="grid">
${tile('krish-logo-on-navy.svg', palette.navy, 'Logo on navy', ' <a href="krish-logo-on-navy-1600.png" download>PNG</a>')}
${tile('krish-logo-on-light.svg', '#fff', 'Logo on light', ' <a href="krish-logo-on-light-1600.png" download>PNG</a>')}
${tile('krish-logo-mono.svg', '#fff', 'Logo, one colour')}
${tile('krish-wordmark-on-navy.svg', palette.navy, 'Name only, on navy')}
${tile('krish-wordmark-on-light.svg', '#fff', 'Name only, on light')}
${tile('krish-mark.svg', palette.navy, 'Mark on navy')}
${tile('krish-mark-light.svg', '#fff', 'Mark on light')}
${tile('krish-mark-mono.svg', '#fff', 'Mark, one colour')}
${tile('krish-seal-gold.svg', palette.navy, 'Seal, gold')}
${tile('krish-seal-navy.svg', palette.ivory, 'Seal, navy')}
${tile('krish-seal-stamp.svg', palette.ivory, 'Seal as a rubber stamp')}
${tile('krish-icon.svg', '#e9e4d8', 'App icon', ' <a href="../icon-512.png" download>PNG</a>')}
</div></div></section>
<section><div class="wrap"><h2>Colours</h2><ul class="swatches">
${sw('Navy', palette.navy, 'The ground: header, footer, cover')}${sw('Gold', palette.gold, 'The quill tip, the eye on small sizes')}${sw('Ivory', palette.ivory, 'Paper', true)}
${sw('Light green', palette.plume, 'Letters above the quill, on navy')}${sw('Green', palette.plumeDeep, 'Letters below the quill on navy, above it on light')}${sw('Deep green', palette.vane, 'Letters below the quill, on light')}
${sw('Bronze', palette.bronze, 'Outer eye; the quill tip on light')}${sw('Teal', palette.teal, 'Eye')}${sw('Aqua', palette.aqua, 'Inner eye')}${sw('Deep blue', palette.core, 'The pupil')}${sw('Stamp red', palette.stamp, 'The seal as a stamp')}
</ul></div></section>
<section><div class="wrap"><h2>Type</h2><p><b>Krish Consultancy</b> is Plus Jakarta Sans ExtraBold (800), tracked in slightly. <b>NAIROBI · WORLDWIDE</b> is Plus Jakarta Sans Bold (700) in capitals, spaced wide. The website sets its headings in Plus Jakarta Sans and its reading text in Inter. Both are free fonts under the SIL Open Font License. In the logo files the letters are outlines, so no font needs to be installed.</p></div></section>
<section><div class="wrap"><h2>Small sizes</h2><div class="sizes">
${[16, 32, 48, 180].map((s) => `<div><img src="${s === 180 ? '../apple-touch-icon.png' : s === 32 ? '../favicon-32.png' : 'krish-icon.svg'}" width="${Math.min(s, 96)}" height="${Math.min(s, 96)}" alt=""><span>${s}px</span></div>`).join('')}
</div><p>Under about 60px tall, as in the website header, the logo has a small-size drawing: a heavier quill tip and a bigger eye with three rings, without the fine barbs. Favicons and the app icon use the mark.</p></div></section>
<section><div class="wrap rules">
<div><h3>Give it room</h3><p>Keep clear space round the logo at least the height of the eye of the feather.</p></div>
<div><h3>Two grounds</h3><p>The navy version on navy or dark photos, the light version on white or ivory. Use the one-colour files for single-colour printing, embroidery or engraving.</p></div>
<div><h3>Leave it as drawn</h3><p>Don't stretch it, straighten the quill, recolour it, add shadows or set the name in another font.</p></div>
</div></section>
</main>
<footer><div class="wrap">Krish Consultancy logo, drawn for <a href="../">the Krish Consultancy website</a>. All files are made by <code>scripts/make-logo.mjs</code>.</div></footer>
</body></html>
`;
writeFileSync(brand + 'index.html', sheet);

console.log(`Wrote ${Object.keys(files).length} SVGs, 2 PNGs and the brand sheet to public/brand, src/data/logo.json, icons and og.jpg`);
