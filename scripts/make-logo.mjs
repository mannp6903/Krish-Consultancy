// Builds every Krish Consultancy logo file from one drawing.
//
// The icon: a peacock feather (mor pankh: Krish, for Krishna, who wears one in
// his hair), leaning 30 degrees forward like a plane climbing after takeoff.
// Beside it, "Krish Consultancy" in Plus Jakarta Sans, the site's headline face:
// Krish in ivory or navy, Consultancy in gold, NAIROBI · ANAND underneath. The
// lettering is outlined (scripts/logo/type.json), so no file needs a web font.
//
//   node scripts/make-logo.mjs
//
// Writes public/brand/* (the logo files and the brand sheet), src/data/logo.json
// (the feather for the site's BrandMark and BrandLogo), the favicons, the app
// icons and the share image (public/og.jpg).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
// One decimal is a hundredth of a pixel in the header and still crisp in print.
const trim = (d) => d.replace(/-?\d+\.\d+/g, (m) => String(Math.round(+m * 10) / 10));
const type = JSON.parse(readFileSync(root('scripts/logo/type.json'), 'utf8'), (k, v) => (['d', 'krish', 'consultancy'].includes(k) && typeof v === 'string' ? trim(v) : v));

export const palette = {
  navy: '#0b2940', gold: '#e2b65c', ivory: '#f6f2ea', mist: '#c4d1de', slate: '#3f5165',
  goldText: '#8c6118', // gold for small type on light grounds: 4.9:1 on ivory
  stamp: '#9b2f2f',
  vane: '#0f5d4f', vane2: '#137a66', bronze: '#c9952f', teal: '#0b7a77', aqua: '#2bb3a5', core: '#13315c',
};
const r = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;

// ---------- The feather (drawn upright, tip up, then tilted) ----------
// A rounded teardrop centred on (0, cy), w wide and h tall, its point at the bottom.
function drop(cy, w, h, sharp = 0.55, half = false) {
  const t = cy - h * 0.5, b = cy + h * 0.5, x = w / 2, k = 0.56, m = cy - h * 0.12;
  const right = `C${r(x * k)} ${r(t)} ${r(x)} ${r(t + h * 0.08)} ${r(x)} ${r(m)}C${r(x)} ${r(m + h * 0.2)} ${r(x * sharp)} ${r(b - h * 0.18)} 0 ${r(b)}`;
  if (half) return `M0 ${r(t)}${right}Z`; // the right half, for the vane's second shade
  return `M0 ${r(b)}C${r(-x * sharp)} ${r(b - h * 0.18)} ${r(-x)} ${r(m + h * 0.2)} ${r(-x)} ${r(m)}C${r(-x)} ${r(t + h * 0.08)} ${r(-x * k)} ${r(t)} 0 ${r(t)}${right}Z`;
}

// small: for favicons and the header. A wider vane, a bigger eye with three
// rings, a heavier quill and no barbs.
function geometry(small) {
  const vane = small ? [-14, 84, 170, 0.46] : [-12, 78, 180, 0.42];
  const eye = small
    ? [[-46, 66, 86, 0.62, 'bronze'], [-49, 46, 60, 0.64, 'teal'], [-52, 24, 32, 0.7, 'core']]
    : [[-44, 60, 80, 0.62, 'bronze'], [-46, 45, 60, 0.62, 'teal'], [-48, 31, 42, 0.64, 'aqua'], [-50, 17, 24, 0.7, 'core']];
  const sw = small ? 8 : 4.2, end = small ? 100 : 120;
  const shaft = (top) => `M${-sw / 2} ${top}L${r(-sw * 0.28)} ${end}L${r(sw * 0.28)} ${end}L${sw / 2} ${top}Z`;
  // Barbs: pairs of curved hairlines rising from the quill, kept inside the vane.
  const barbs = small ? '' : Array.from({ length: 8 }, (_, i) => {
    const y = 78 - i * 10.5, len = 44, up = 22 + i * 1.2;
    return `M0 ${r(y)}Q${r(-len * 0.45)} ${r(y - up * 0.35)} ${-len} ${r(y - up)}M0 ${r(y)}Q${r(len * 0.45)} ${r(y - up * 0.35)} ${len} ${r(y - up)}`;
  }).join('');
  return {
    vane: drop(...vane), vaneRight: drop(...vane, true), shaft: shaft(-10), monoShaft: shaft(0), barbs,
    eye: eye.map(([cy, w, h, s, c]) => ({ d: drop(cy, w, h, s), c })),
  };
}
const G = { full: geometry(false), small: geometry(true) };

// tone 'colour': its own colours (light: a deeper quill for pale grounds).
// 'mono': one ink, the rings of the eye and the quill cut out (even-odd).
function feather({ small = false, tilt = 30, tone = 'colour', ink = '#000', id = 'kc' } = {}) {
  const g = small ? G.small : G.full;
  let body;
  if (tone === 'mono') {
    body = `<path d="${g.vane}${g.monoShaft}${g.eye.map((e) => e.d).join('')}" fill="${ink}" fill-rule="evenodd"/>`;
  } else {
    const quill = tone === 'light' ? palette.bronze : palette.gold;
    const barbs = g.barbs
      ? `<clipPath id="${id}-vane"><path d="${g.vane}"/></clipPath><path d="${g.barbs}" clip-path="url(#${id}-vane)" stroke="${palette.gold}" stroke-opacity=".42" stroke-width="1.4" stroke-linecap="round" fill="none"/>`
      : '';
    body = `<path d="${g.vane}" fill="${palette.vane}"/><path d="${g.vaneRight}" fill="${palette.vane2}"/>${barbs}` +
      `<path d="${g.shaft}" fill="${quill}"/>${g.eye.map((e) => `<path d="${e.d}" fill="${palette[e.c]}"/>`).join('')}`;
  }
  return `<g transform="rotate(${tilt})">${body}</g>`;
}

// Bounds of the tilted feather, from its path points (control points included).
function bounds({ small = false, tilt = 30 } = {}) {
  const g = small ? G.small : G.full;
  const a = (tilt * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const n = [g.vane, g.shaft, ...g.eye.map((e) => e.d)].join(' ').match(/-?\d+(\.\d+)?/g).map(Number);
  const pts = [];
  for (let i = 0; i < n.length; i += 2) pts.push([n[i] * c - n[i + 1] * s, n[i] * s + n[i + 1] * c]);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), pts };
}
const fit = (b, pad, square = false) => {
  const w = b.x1 - b.x0, h = b.y1 - b.y0;
  if (!square) return [r(b.x0 - pad), r(b.y0 - pad), r(w + 2 * pad), r(h + 2 * pad)];
  const s = Math.max(w, h);
  return [r(b.x0 - (s - w) / 2 - pad), r(b.y0 - (s - h) / 2 - pad), r(s + 2 * pad), r(s + 2 * pad)];
};
const fullBox = fit(bounds(), 2);
const smallBox = fit(bounds({ small: true }), 2);

// ---------- The lockup ----------
// Laid out as the approved design: icon height h, a gap of 0.16h, the name at
// 0.42h, NAIROBI · ANAND at 0.15h after 0.12h, the text block centred on the
// icon (line height 1; Plus Jakarta Sans sets the baseline 0.908 em down).
const h = fullBox[3];
const textX = r(fullBox[2] + 0.16 * h);
const blockTop = (h - 0.69 * h) / 2;
const nameY = r(blockTop + 0.908 * 0.42 * h - type.name.cap);
const subY = r(blockTop + 0.54 * h + 0.908 * 0.15 * h - type.sub.cap);
const lockupBox = [-4, -4, r(textX + Math.max(type.name.inkRight, type.sub.inkRight) + 8), r(h + 8)];
const schemes = {
  navy: { name: palette.ivory, accent: palette.gold, sub: palette.mist, tone: 'colour' },
  light: { name: palette.navy, accent: palette.goldText, sub: palette.slate, tone: 'light' },
  mono: { name: '#000', accent: '#000', sub: '#000', tone: 'mono' },
};
function lockup(scheme, id = 'kc') {
  const s = schemes[scheme];
  return `<g transform="translate(${-fullBox[0]} ${-fullBox[1]})">${feather({ tone: s.tone, id })}</g>` +
    `<g transform="translate(${textX} ${nameY})"><path d="${type.name.krish}" fill="${s.name}"/><path d="${type.name.consultancy}" fill="${s.accent}"/></g>` +
    `<path transform="translate(${textX} ${subY})" d="${type.sub.d}" fill="${s.sub}"/>`;
}

// ---------- The seal ----------
// KRISH CONSULTANCY over the top, NAIROBI · ANAND upright along the bottom,
// the feather in the middle.
const fb = bounds();
const fcx = (fb.x0 + fb.x1) / 2, fcy = (fb.y0 + fb.y1) / 2;
const fReach = Math.max(...fb.pts.map(([x, y]) => Math.hypot(x - fcx, y - fcy)));
function seal({ ink = palette.gold, tone = 'colour', id = 'kc' } = {}) {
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
  const s = r2(122 / fReach);
  return `<g fill="none" stroke="${ink}"><circle cx="${C}" cy="${C}" r="192" stroke-width="5"/><circle cx="${C}" cy="${C}" r="183.5" stroke-width="1.4"/>` +
    `<circle cx="${C}" cy="${C}" r="141" stroke-width="1.4"/><circle cx="${C}" cy="${C}" r="134.5" stroke-width="4"/></g>` +
    `<g fill="${ink}">${arc(type.sealTop, false)}${arc(type.sealBottom, true)}` +
    `<path d="M${C - mid - 4} ${C}l4-4 4 4-4 4ZM${C + mid - 4} ${C}l4-4 4 4-4 4Z"/></g>` +
    `<g transform="translate(${r2(C - fcx * s)} ${r2(C - fcy * s)}) scale(${s})">${feather({ tone, ink, id })}</g>`;
}

const svg = (viewBox, body, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.join(' ')}"${extra}>${body}</svg>\n`;
const titled = (t, body) => `<title>${t}</title>${body}`;

// ---------- Files ----------
const brand = root('public/brand/');
rmSync(brand, { recursive: true, force: true });
mkdirSync(brand, { recursive: true });
const NAME = 'Krish Consultancy, Nairobi and Anand';
const iconBox = fit(bounds(), 6, true);
const files = {
  'krish-logo-on-navy.svg': svg(lockupBox, titled(NAME, lockup('navy'))),
  'krish-logo-on-light.svg': svg(lockupBox, titled(NAME, lockup('light'))),
  'krish-logo-mono.svg': svg(lockupBox, titled(NAME, lockup('mono'))),
  'krish-feather.svg': svg(iconBox, titled('Krish Consultancy', feather())),
  'krish-feather-light.svg': svg(iconBox, titled('Krish Consultancy', feather({ tone: 'light' }))),
  'krish-feather-mono.svg': svg(iconBox, titled('Krish Consultancy', feather({ tone: 'mono' }))),
  'krish-seal-gold.svg': svg([0, 0, 400, 400], titled(NAME, seal({ ink: palette.gold }))),
  'krish-seal-navy.svg': svg([0, 0, 400, 400], titled(NAME, seal({ ink: palette.navy, tone: 'light' }))),
  'krish-seal-stamp.svg': svg([0, 0, 400, 400], titled(NAME, seal({ ink: palette.stamp, tone: 'mono' }))),
};

// App icon: the small feather on a navy square, leaning a touch further to fill it.
const appBox = fit(bounds({ small: true, tilt: 32 }), 14, true);
const icon = (rounded) => svg(appBox,
  `<rect x="${appBox[0]}" y="${appBox[1]}" width="${appBox[2]}" height="${appBox[3]}"${rounded ? ` rx="${r(appBox[2] * 0.22)}"` : ''} fill="${palette.navy}"/>` +
  feather({ small: true, tilt: 32 }));
files['krish-icon.svg'] = icon(true);
for (const [name, body] of Object.entries(files)) writeFileSync(brand + name, body);

// The feather for the site (LogoDefs draws it once per page; BrandMark and
// BrandLogo <use> it). Its clip path id is unique on the page.
mkdirSync(root('src/data'), { recursive: true });
writeFileSync(root('src/data/logo.json'), JSON.stringify({
  full: { viewBox: fullBox.join(' '), body: feather({ id: 'kc-full' }) },
  small: { viewBox: smallBox.join(' '), body: feather({ small: true }) },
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
// At 16px the feather fills more of the square, so its eye still shows.
const tight = fit(bounds({ small: true, tilt: 32 }), 4, true);
const icon16 = svg(tight, `<rect x="${tight[0]}" y="${tight[1]}" width="${tight[2]}" height="${tight[3]}" rx="${r(tight[2] * 0.18)}" fill="${palette.navy}"/>${feather({ small: true, tilt: 32 })}`);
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
const lockH = 100, lockScale = lockH / h;
const og = type.og;
const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><linearGradient id="fade" x1="0" x2="1"><stop offset="0.4" stop-color="${palette.navy}"/><stop offset="0.72" stop-color="${palette.navy}" stop-opacity="0.35"/><stop offset="1" stop-color="${palette.navy}" stop-opacity="0"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#fade)"/>
${rosette(250, 470, 420)}
<g transform="translate(72 64) scale(${r2(lockScale * 1000) / 1000})">${lockup('navy', 'og')}</g>
<g transform="translate(76 262)" fill="${palette.ivory}">${og.lines.map((ln, i) => `<g transform="translate(0 ${r2(i * og.lead)})">${ln.map((run) => `<path transform="translate(${run.x} 0)" d="${run.d}"${run.gold ? ` fill="${palette.gold}"` : ''}/>`).join('')}</g>`).join('')}</g>
<g transform="translate(1004 456) rotate(-12) translate(-104 -104) scale(0.52)" opacity="0.94">${seal({ ink: palette.gold, tone: 'mono' })}</g>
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
const guide = `stroke="${palette.stamp}" stroke-width=".7" fill="none"`;
const label = (x, y, t, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="ui-monospace, Menlo, monospace" font-size="6.4" letter-spacing=".5" fill="${palette.stamp}">${t}</text>`;
const tip = (d, deg = 30) => { const a = (deg * Math.PI) / 180; return [r(d * Math.sin(a)), r(-d * Math.cos(a))]; };
const [tx, ty] = tip(150), [bx, by] = tip(-128);
const conBox = [-170, -168, 400, 312];
const construction = svg(conBox,
  `<path d="${G.full.vane}" fill="none" stroke="${palette.navy}" stroke-opacity=".28" stroke-width=".8" stroke-dasharray="3 3"/>` +
  `<path d="M0 132V-160" ${guide} stroke-dasharray="2 3"/><path d="M${bx} ${by}L${tx} ${ty}" ${guide}/>` +
  `<path d="M0 -150A150 150 0 0 1 ${tx} ${ty}" ${guide}/><circle r="1.8" fill="${palette.stamp}"/>` +
  feather({ id: 'con' }) +
  label(r(tx + 7), r(ty + 4), '30°, THE CLIMB AFTER TAKEOFF') +
  label(-8, -152, 'UPRIGHT', 'end') +
  label(r(tip(46)[0] + 50), r(tip(46)[1] - 14), 'THE EYE OF THE FEATHER') +
  label(40, 38, 'TWO SHADES OF GREEN:') + label(40, 47, 'NAIROBI AND ANAND') +
  label(-68, 104, 'GOLD QUILL', 'end'),
  ' role="img" aria-label="How the icon is built: a peacock feather drawn upright, then leaned 30 degrees forward like a plane climbing after takeoff"');
const tile = (file, bg, name, extra = '') => `<figure class="tile" style="background:${bg}"><div class="tile__art">${inline(file)}</div><figcaption><span>${name}</span><a href="${file}" download>SVG</a>${extra}</figcaption></figure>`;
const sw = (name, hex, note, light = false) => `<li style="--c:${hex}"><span class="chip${light ? ' chip--light' : ''}"></span><b>${name}</b><code>${hex}</code><small>${note}</small></li>`;
const sheet = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Krish Consultancy logo and brand files</title>
<meta name="description" content="The Krish Consultancy logo: the peacock feather leaning like a plane after takeoff, its colours, its type, and every logo file to download.">
<meta name="robots" content="noindex"><link rel="icon" href="../favicon.ico" sizes="any">
<style>
:root{--navy:${palette.navy};--gold:${palette.gold};--ivory:${palette.ivory};--ink:#14212b}
*{box-sizing:border-box}body{margin:0;background:var(--ivory);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
.wrap{max-width:1120px;margin:0 auto;padding:0 28px}
header{background:var(--navy);padding:72px 0 64px}
header h1{margin:0}header svg{display:block;height:auto;width:min(620px,100%)}
header p{color:#c4d1de;max-width:56ch;margin:28px 0 0;font-size:1.1rem}
h2{font:600 .78rem/1 ui-monospace,Menlo,monospace;letter-spacing:.22em;text-transform:uppercase;color:#7a5813;margin:0 0 18px}
section{padding:64px 0;border-bottom:1px solid #d9d2c3}
.idea{display:grid;gap:40px;align-items:center}@media(min-width:860px){.idea{grid-template-columns:1fr 1fr}}
.idea svg{width:100%;height:auto;background:#fff;border-radius:14px}
.idea ol{margin:0;padding-left:1.2em}.idea li{margin:0 0 .8em}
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
<header><div class="wrap"><h1>${inline('krish-logo-on-navy.svg', 'role="img" aria-label="Krish Consultancy, Nairobi and Anand"')}</h1>
<p>A peacock feather, leaning forward like a plane after takeoff, beside the name in Plus Jakarta Sans.</p></div></header>
<main>
<section><div class="wrap idea"><div>${construction}</div><div><h2>The idea</h2><ol>
<li><b>Krish, for Krishna.</b> The peacock feather (mor pankh) he wears in his hair is the brand's oldest sign, and the old logo's too.</li>
<li><b>Cleared for takeoff.</b> The feather is drawn upright, then leaned 30° forward, the angle of a plane climbing away from the runway. It carries the tagline: your dreams are cleared for takeoff.</li>
<li><b>Two shades, two offices.</b> The vane is split into two greens down the quill, for Nairobi and Anand.</li>
<li><b>Plain words.</b> The name is set in Plus Jakarta Sans, the site's headline face: Krish in ivory or navy, Consultancy in gold.</li></ol></div></div></section>
<section><div class="wrap"><h2>Logo files</h2><div class="grid">
${tile('krish-logo-on-navy.svg', palette.navy, 'Logo on navy', ' <a href="krish-logo-on-navy-1600.png" download>PNG</a>')}
${tile('krish-logo-on-light.svg', '#fff', 'Logo on light', ' <a href="krish-logo-on-light-1600.png" download>PNG</a>')}
${tile('krish-logo-mono.svg', '#fff', 'Logo, one colour')}
${tile('krish-feather.svg', palette.navy, 'Feather on navy')}
${tile('krish-feather-light.svg', '#fff', 'Feather on light')}
${tile('krish-feather-mono.svg', '#fff', 'Feather, one colour')}
${tile('krish-seal-gold.svg', palette.navy, 'Seal, gold')}
${tile('krish-seal-navy.svg', palette.ivory, 'Seal, navy')}
${tile('krish-seal-stamp.svg', palette.ivory, 'Seal as a rubber stamp')}
${tile('krish-icon.svg', '#e9e4d8', 'App icon', ' <a href="../icon-512.png" download>PNG</a>')}
</div></div></section>
<section><div class="wrap"><h2>Colours</h2><ul class="swatches">
${sw('Navy', palette.navy, 'The ground: header, footer, cover')}${sw('Gold', palette.gold, 'Consultancy, the quill')}${sw('Ivory', palette.ivory, 'Krish on navy; paper', true)}
${sw('Gold for print on light', palette.goldText, 'Consultancy on white or ivory')}${sw('Vane', palette.vane, 'Feather, left half')}${sw('Vane, light', palette.vane2, 'Feather, right half')}
${sw('Bronze', palette.bronze, 'Feather, outer eye')}${sw('Teal', palette.teal, 'Feather, eye')}${sw('Aqua', palette.aqua, 'Feather, inner eye')}${sw('Deep blue', palette.core, 'Feather, pupil')}${sw('Stamp red', palette.stamp, 'The seal as a stamp')}
</ul></div></section>
<section><div class="wrap"><h2>Type</h2><p><b>Krish Consultancy</b> is Plus Jakarta Sans ExtraBold (800), tracked in slightly. <b>NAIROBI · ANAND</b> is Plus Jakarta Sans Bold (700) in capitals, spaced wide. The website sets its headings in Plus Jakarta Sans and its reading text in Inter. Both are free fonts under the SIL Open Font License. In the logo files the letters are outlines, so no font needs to be installed.</p></div></section>
<section><div class="wrap"><h2>Small sizes</h2><div class="sizes">
${[16, 32, 48, 180].map((s) => `<div><img src="${s === 180 ? '../apple-touch-icon.png' : s === 32 ? '../favicon-32.png' : 'krish-icon.svg'}" width="${Math.min(s, 96)}" height="${Math.min(s, 96)}" alt=""><span>${s}px</span></div>`).join('')}
</div><p>For favicons, the app icon and the website header the feather has a small-size drawing: a wider vane, a bigger eye with three rings and a heavier quill, without the fine barbs.</p></div></section>
<section><div class="wrap rules">
<div><h3>Give it room</h3><p>Keep clear space round the logo at least the height of the eye of the feather.</p></div>
<div><h3>Two grounds</h3><p>The navy version on navy or dark photos, the light version on white or ivory. Use the one-colour files for single-colour printing, embroidery or engraving.</p></div>
<div><h3>Leave it as drawn</h3><p>Don't stretch it, straighten the feather, recolour it, add shadows or set the name in another font.</p></div>
</div></section>
</main>
<footer><div class="wrap">Krish Consultancy logo, drawn for <a href="../">the Krish Consultancy website</a>. All files are made by <code>scripts/make-logo.mjs</code>.</div></footer>
</body></html>
`;
writeFileSync(brand + 'index.html', sheet);

console.log(`Wrote ${Object.keys(files).length} SVGs, 2 PNGs and the brand sheet to public/brand, src/data/logo.json, icons and og.jpg`);
