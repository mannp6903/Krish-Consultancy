// Builds every Krish Consultancy logo file from one piece of geometry.
//
// The mark: Bodoni Moda's own capital K (weight 800, optical size 11), whose
// hairline arm becomes a peacock-feather quill (Krish, for Krishna, who wears
// the mor pankh). The quill rises at the arm's own angle, like a plane after
// takeoff, and ends in the feather's eye. Two hairline rings around the eye
// stand for the two offices, Nairobi and Anand, and echo the guilloché and
// stamps on the site. The lettering is outlined (scripts/logo/type.json), so no
// file depends on a web font.
//
//   node scripts/make-logo.mjs
//
// Writes public/brand/*.svg, src/data/logo.json (used by BrandMark and
// BrandLogo), the favicons, the app icons and the share image (public/og.jpg).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
// One decimal is a hundredth of a pixel in the header and still crisp in print.
const trim = (d) => d.replace(/-?\d+\.\d+/g, (m) => String(Math.round(+m * 10) / 10));
const type = JSON.parse(readFileSync(root('scripts/logo/type.json'), 'utf8'), (k, v) => (k === 'd' && typeof v === 'string' ? trim(v) : v));

export const palette = {
  navy: '#0b2940', gold: '#e2b65c', ivory: '#f6f2ea', stamp: '#9b2f2f',
  bronze: '#a8782a', teal: '#0b7a77', aqua: '#27a8a1', core: '#13315c',
};

// ---------- Geometry (font units, y up; cap height 1500) ----------
const S = 0.1; // font units to SVG units: cap height 150, cap top at y = 0
const r = (n) => Math.round(n * 100) / 100;
const r1 = (n) => Math.round(n * 10) / 10;
const pt = ([x, y]) => `${r1(x * S)} ${r1((1500 - y) * S)}`;
const poly = (pts) => `M${pts.map(pt).join('L')}Z`;

const STEM = [[38, 0], [38, 39], [219, 39], [219, 1461], [38, 1461], [38, 1500], [784, 1500], [784, 1461], [585, 1461], [585, 39], [755, 39], [755, 0]];
const LEG = [[846, 0], [846, 39], [1018, 39], [616, 744], [860, 1008], [1433, 39], [1612, 39], [1612, 0]];
// Bodoni's arm runs from (320..375, 434) to (1252..1307, 1461); the quill follows it.
const A0 = [347.5, 434];
const L = Math.hypot(932, 1027);
const u = [932 / L, 1027 / L];
const n = [-u[1], u[0]];
const along = (d, side = 0) => [A0[0] + u[0] * d + n[0] * side, A0[1] + u[1] * d + n[1] * side];

// A teardrop laid along the quill: an ellipse whose back half is pinched to a point.
function drop(c, rx, ry, pull = 0.6, stretch = 0.32, steps = 72) {
  const pts = [];
  for (let k = 0; k < steps; k++) {
    const t = (k / steps) * Math.PI * 2;
    let a = rx * Math.cos(t), b = ry * Math.sin(t);
    if (a < 0) { const q = -a / rx; b *= 1 - pull * q * q; a *= 1 + stretch * q * q; }
    pts.push([c[0] + a * u[0] + b * n[0], c[1] + a * u[1] + b * n[1]]);
  }
  return poly(pts);
}

// small: for favicons. A bigger eye, a heavier quill, no rings.
function mark({ small = false } = {}) {
  const E = small ? 1.4 : 1;
  const D = small ? 1490 : 1545;
  const c = (k) => along(D + k * E);
  const tipHalf = small ? 24 : 8;
  const tip = D - 40 * E;
  const base = small ? [[300, 434], [395, 434]] : [[320, 434], [375, 434]];
  // Clockwise, like the font's own contours, so overlapping parts add up.
  const quill = [base[0], along(tip, tipHalf), along(tip, -tipHalf), base[1]];
  const m = {
    body: poly(STEM) + poly(LEG) + poly(quill),
    eye: {
      bronze: drop(c(0), 215 * E, 150 * E),
      teal: drop(c(15), 178 * E, 124 * E),
      aqua: drop(c(29), 136 * E, 96 * E, 0.68),
      core: drop(c(41), 84 * E, 68 * E, 0.85, 0.42),
    },
    rings: small ? [] : [1, 2].map((i) => drop(c(-16 * i), (215 + 62 * i) * E, (150 + 50 * i) * E)),
    ring: 2.6,
  };
  // bounds in SVG units
  const nums = (m.body + Object.values(m.eye).join('') + m.rings.join('')).match(/-?\d+(?:\.\d+)?/g).map(Number);
  const xs = nums.filter((_, i) => i % 2 === 0), ys = nums.filter((_, i) => i % 2 === 1);
  m.box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys) - m.ring, y1: Math.max(...ys) };
  return m;
}

const M = mark();
const MS = mark({ small: true });

// ---------- SVG pieces ----------
// tone 'colour': the feather in its own colours. 'mono': one ink; the eye is cut
// out with even-odd, so it works on any ground.
function markSvg(m, { ink = 'currentColor', tone = 'colour' } = {}) {
  const rings = m.rings.map((d) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${m.ring}"/>`).join('');
  const eye = tone === 'colour'
    ? `<path d="${m.eye.bronze}" fill="${palette.bronze}"/><path d="${m.eye.teal}" fill="${palette.teal}"/><path d="${m.eye.aqua}" fill="${palette.aqua}"/><path d="${m.eye.core}" fill="${palette.core}"/>`
    : `<path d="${m.eye.bronze}${m.eye.aqua}${m.eye.core}" fill="${ink}" fill-rule="evenodd"/>`;
  return `<path d="${m.body}" fill="${ink}"/>${rings}${eye}`;
}

const square = (box, pad) => {
  const w = box.x1 - box.x0, h = box.y1 - box.y0, s = Math.max(w, h) + pad * 2;
  return [r(box.x0 - (s - w) / 2), r(box.y0 - (s - h) / 2), r(s), r(s)];
};

// The lockup: the mark is the K of KRISH; CONSULTANCY is set to the same width.
const SUB_Y = 180;
const lockupBox = [-2, r(M.box.y0 - 4), r(type.rish.right + 6), r(SUB_Y + type.consultancy.cap + 4 - (M.box.y0 - 4))];
// For small sizes (the header, the quote sticker): the favicon mark, with its
// bigger eye and heavier quill, so the feather still reads at 50px tall.
const lockupSmallBox = [-2, r(MS.box.y0 - 4), r(type.rish.right + 6), r(SUB_Y + type.consultancy.cap + 4 - (MS.box.y0 - 4))];
function lockupSvg({ ink = 'currentColor', tone = 'colour' } = {}) {
  return markSvg(M, { ink, tone }) +
    `<path d="${type.rish.d}" fill="${ink}"/><path transform="translate(${type.consultancy.x} ${SUB_Y})" d="${type.consultancy.d}" fill="${ink}"/>`;
}

// The seal: KRISH CONSULTANCY over the top, NAIROBI · ANAND upright along the bottom.
function sealSvg({ ink = 'currentColor', tone = 'colour' } = {}) {
  const C = 200, cap = type.ringCap, mid = 163;
  const arc = (glyphs, bottom) => {
    const last = glyphs[glyphs.length - 1];
    const W = last.x + last.adv;
    return glyphs.filter((g) => g.d).map((g) => {
      const off = g.x + g.adv / 2 - W / 2;
      const deg = r(((bottom ? -off : off) / mid) * (180 / Math.PI));
      const y = bottom ? C + 174 - cap : C - 152 - cap;
      return `<path transform="rotate(${deg} ${C} ${C}) translate(${r(C - g.x - g.adv / 2)} ${r(y)})" d="${g.d}"/>`;
    }).join('');
  };
  const s = 0.84, mx = (M.box.x0 + M.box.x1) / 2, my = (M.box.y0 + M.box.y1) / 2 + 4;
  return `<g fill="none" stroke="${ink}"><circle cx="${C}" cy="${C}" r="192" stroke-width="5"/><circle cx="${C}" cy="${C}" r="183.5" stroke-width="1.4"/>` +
    `<circle cx="${C}" cy="${C}" r="141" stroke-width="1.4"/><circle cx="${C}" cy="${C}" r="134.5" stroke-width="4"/></g>` +
    `<g fill="${ink}">${arc(type.sealTop, false)}${arc(type.sealBottom, true)}` +
    `<path d="M${C - mid - 4} ${C}l4-4 4 4-4 4ZM${C + mid - 4} ${C}l4-4 4 4-4 4Z"/></g>` +
    `<g transform="translate(${r(C - mx * s)} ${r(C - my * s)}) scale(${s})">${markSvg(M, { ink, tone })}</g>`;
}

const svg = (viewBox, body, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.join(' ')}"${extra}>${body}</svg>\n`;
const titled = (t, body) => `<title>${t}</title>${body}`;

// ---------- Files ----------
const markBox = square(M.box, 6);
const brand = root('public/brand/');
mkdirSync(brand, { recursive: true });
const files = {
  'krish-mark-gold.svg': svg(markBox, titled('Krish Consultancy', markSvg(M, { ink: palette.gold }))),
  'krish-mark-navy.svg': svg(markBox, titled('Krish Consultancy', markSvg(M, { ink: palette.navy }))),
  'krish-mark-mono.svg': svg(markBox, titled('Krish Consultancy', markSvg(M, { ink: '#000', tone: 'mono' }))),
  'krish-logo-gold.svg': svg(lockupBox, titled('Krish Consultancy', lockupSvg({ ink: palette.gold }))),
  'krish-logo-navy.svg': svg(lockupBox, titled('Krish Consultancy', lockupSvg({ ink: palette.navy }))),
  'krish-logo-mono.svg': svg(lockupBox, titled('Krish Consultancy', lockupSvg({ ink: '#000', tone: 'mono' }))),
  'krish-seal-gold.svg': svg([0, 0, 400, 400], titled('Krish Consultancy, Nairobi and Anand', sealSvg({ ink: palette.gold }))),
  'krish-seal-navy.svg': svg([0, 0, 400, 400], titled('Krish Consultancy, Nairobi and Anand', sealSvg({ ink: palette.navy }))),
  'krish-seal-stamp.svg': svg([0, 0, 400, 400], titled('Krish Consultancy, Nairobi and Anand', sealSvg({ ink: palette.stamp, tone: 'mono' }))),
};

// App icon: the small mark on a navy square.
const iconBox = square(MS.box, 22);
const icon = (rounded) => svg(iconBox,
  `<rect x="${iconBox[0]}" y="${iconBox[1]}" width="${iconBox[2]}" height="${iconBox[3]}"${rounded ? ` rx="${r(iconBox[2] * 0.22)}"` : ''} fill="${palette.navy}"/>` +
  markSvg(MS, { ink: palette.gold }));
files['krish-icon.svg'] = icon(true);
for (const [name, body] of Object.entries(files)) writeFileSync(brand + name, body);

// Paths for the site's components (BrandMark, BrandLogo).
mkdirSync(root('src/data'), { recursive: true });
writeFileSync(root('src/data/logo.json'), JSON.stringify({
  mark: { viewBox: markBox.join(' '), body: M.body, rings: M.rings, ring: M.ring, eye: M.eye },
  small: { viewBox: square(MS.box, 6).join(' '), body: MS.body, eye: MS.eye },
  lockup: { viewBox: lockupBox.join(' '), smallViewBox: lockupSmallBox.join(' '), rish: type.rish.d, sub: type.consultancy.d, subX: type.consultancy.x, subY: SUB_Y },
  palette: { bronze: palette.bronze, teal: palette.teal, aqua: palette.aqua, core: palette.core },
}) + '\n');

// ---------- Raster icons ----------
const png = (svgText, size) => sharp(Buffer.from(svgText), { density: 72 * Math.max(1, size / 64) }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
const pub = (p) => root(`public/${p}`);
writeFileSync(pub('favicon-32.png'), await png(icon(true), 32));
writeFileSync(pub('apple-touch-icon.png'), await png(icon(false), 180)); // iOS rounds the corners itself
writeFileSync(pub('icon-512.png'), await png(icon(false), 512));
writeFileSync(brand + 'krish-logo-gold-1600.png', await sharp(Buffer.from(files['krish-logo-gold.svg']), { density: 72 * 5 }).resize({ width: 1600 }).png().toBuffer());
writeFileSync(brand + 'krish-logo-navy-1600.png', await sharp(Buffer.from(files['krish-logo-navy.svg']), { density: 72 * 5 }).resize({ width: 1600 }).png().toBuffer());

// favicon.ico: PNG images inside an ICO container (16, 32, 48).
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => png(icon(true), s)));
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
// The photo on the right, faded into navy; the lockup, the headline and the
// seal pressed on like a stamp; a guilloché rosette engraved behind the type.
function rosette(cx, cy, R) {
  const TAU = Math.PI * 2, out = [];
  const path = (f) => {
    let d = '';
    for (let k = 0; k <= 720; k++) { const [x, y] = f((k / 720) * TAU); d += `${k ? 'L' : 'M'}${r(cx + x)} ${r(cy + y)}`; }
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
const lockH = 92, lockScale = lockH / lockupBox[3];
const head1 = type.og;
const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><linearGradient id="fade" x1="0" x2="1"><stop offset="0.38" stop-color="${palette.navy}"/><stop offset="0.7" stop-color="${palette.navy}" stop-opacity="0.35"/><stop offset="1" stop-color="${palette.navy}" stop-opacity="0"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#fade)"/>
${rosette(250, 470, 420)}
<g transform="translate(76 ${r(70 - lockupBox[1] * lockScale)}) scale(${r(lockScale * 1000) / 1000})">${lockupSvg({ ink: palette.gold })}</g>
<g transform="translate(76 252)" fill="${palette.ivory}">${head1.lines.map((ln, i) => `<g transform="translate(0 ${i * head1.lead})">${ln.map((run) => `<path transform="translate(${run.x} 0)" d="${run.d}"${run.gold ? ` fill="${palette.gold}"` : ''}/>`).join('')}</g>`).join('')}</g>
<g transform="translate(1000 452) rotate(-12) translate(-104 -104) scale(0.52)" opacity="0.92">${sealSvg({ ink: palette.gold, tone: 'mono' })}</g>
</svg>`;
const photo = await sharp(root('public/images/hero-plane-1200.webp')).resize(780, H, { fit: 'cover', position: 'right' }).toBuffer();
await sharp({ create: { width: W, height: H, channels: 3, background: palette.navy } })
  .composite([{ input: photo, left: W - 780, top: 0 }, { input: Buffer.from(ogSvg), left: 0, top: 0 }])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(pub('og.jpg'));

// ---------- Brand sheet (public/brand/index.html) ----------
// One page with the idea, the construction, every file to download, the
// colours and the rules. Not linked from the site's menus and not indexed.
const deg = r((Math.atan2(1027, 932) * 180) / Math.PI);
const P = (xy) => pt(xy).split(' ').map(Number);
const [ax, ay] = P(A0), [bx, by] = P(along(1960));
const [ex, ey] = P(along(1545));
const conBox = [M.box.x0 - 40, M.box.y0 - 26, M.box.x1 - M.box.x0 + 150, M.box.y1 - M.box.y0 + 60].map(r);
const guide = `stroke="${palette.stamp}" stroke-width=".6" fill="none"`;
const label = (x, y, t, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="ui-monospace, Menlo, monospace" font-size="5.2" letter-spacing=".4" fill="${palette.stamp}">${t}</text>`;
const [vx, vy] = P(along(930)); // a free stretch of the quill, between the leg and the eye
const a = (deg * Math.PI) / 180;
const construction = svg(conBox,
  `<g opacity=".9"><path d="M${conBox[0]} 0H${conBox[0] + conBox[2]}M${conBox[0]} 150H${conBox[0] + conBox[2]}M${conBox[0]} ${r(M.box.y0)}H${conBox[0] + conBox[2]}" ${guide} stroke-dasharray="2 2"/>` +
  `<path d="M${ax} ${ay}L${bx} ${by}" ${guide}/>` +
  `<path d="M${vx} ${vy}h34M${r(vx + 16)} ${vy}A16 16 0 0 0 ${r(vx + 16 * Math.cos(a))} ${r(vy - 16 * Math.sin(a))}" ${guide}/>` +
  `<circle cx="${ex}" cy="${ey}" r="1.6" fill="${palette.stamp}"/></g>` +
  markSvg(M, { ink: palette.navy }) +
  label(r(vx + 38), r(vy + 1.8), `${deg}°, THE ARM'S OWN ANGLE`) +
  label(r(conBox[0] + conBox[2] - 2), -2.5, 'CAP LINE', 'end') + label(r(conBox[0] + conBox[2] - 2), 147.5, 'BASELINE', 'end') +
  label(r(conBox[0] + conBox[2] - 2), r(M.box.y0 - 2.5), 'THE EYE RISES ABOVE THE LINE', 'end') +
  label(r(ex + 36), r(ey - 4), 'TWO RINGS: NAIROBI, ANAND'), ' role="img" aria-label="Construction of the mark: Bodoni\'s K, the quill on the arm\'s angle, the eye above the cap line"');
const inline = (file) => files[file].replace(/<title>.*?<\/title>/, '').replace('<svg ', '<svg aria-hidden="true" ');
const tile = (file, bg, label2, extra = '') => `<figure class="tile" style="background:${bg}"><div class="tile__art">${inline(file)}</div><figcaption><span>${label2}</span><a href="${file}" download>SVG</a>${extra}</figcaption></figure>`;
const sw = (name, hex, note, dark = true) => `<li style="--c:${hex}"><span class="chip${dark ? '' : ' chip--light'}"></span><b>${name}</b><code>${hex}</code><small>${note}</small></li>`;
const sheet = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Krish Consultancy logo and brand files</title>
<meta name="description" content="The Krish Consultancy logo: the idea behind the feather K, how it is built, its colours, and every logo file to download.">
<meta name="robots" content="noindex"><link rel="icon" href="../favicon.ico" sizes="any">
<style>
:root{--navy:${palette.navy};--gold:${palette.gold};--ivory:${palette.ivory};--ink:#14212b}
*{box-sizing:border-box}body{margin:0;background:var(--ivory);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
.wrap{max-width:1120px;margin:0 auto;padding:0 28px}
header{background:var(--navy);color:var(--gold);padding:72px 0 64px}
header svg{display:block;height:auto;width:min(560px,100%)}
header p{color:#c9d2da;max-width:56ch;margin:28px 0 0;font-size:1.1rem}
h2{font:600 .78rem/1 ui-monospace,Menlo,monospace;letter-spacing:.22em;text-transform:uppercase;color:#7a5a1e;margin:0 0 18px}
section{padding:64px 0;border-bottom:1px solid #d9d2c3}
.idea{display:grid;gap:40px;align-items:center}@media(min-width:860px){.idea{grid-template-columns:1.1fr 1fr}}
.idea svg{width:100%;height:auto;background:#fff;border-radius:14px}
.idea ol{margin:0;padding-left:1.2em}.idea li{margin:0 0 .8em}
.grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.tile{margin:0;border-radius:14px;overflow:hidden;border:1px solid #0001}
.tile__art{height:210px;display:grid;place-items:center;padding:26px}.tile__art svg{max-width:100%;max-height:100%;width:auto;height:100%}
.tile figcaption{display:flex;gap:12px;align-items:center;background:#fff;padding:10px 14px;font-size:.88rem}
.tile figcaption span{margin-right:auto}.tile a{color:var(--navy);font-weight:600}
.swatches{list-style:none;padding:0;margin:0;display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
.swatches li{display:grid;grid-template-columns:44px 1fr;column-gap:12px;align-items:center}
.chip{grid-row:span 3;width:44px;height:44px;border-radius:50%;background:var(--c)}.chip--light{box-shadow:inset 0 0 0 1px #0002}
.swatches code{font-size:.85rem}.swatches small{color:#5b6670}
.rules{display:grid;gap:24px}@media(min-width:860px){.rules{grid-template-columns:repeat(3,1fr)}}
.rules h3{margin:0 0 6px;font-size:1rem}.rules p{margin:0;color:#3b4852}
.sizes{display:flex;gap:28px;align-items:end;flex-wrap:wrap;background:var(--navy);color:var(--gold);padding:28px;border-radius:14px}
.sizes img{display:block;image-rendering:auto}.sizes span{display:block;color:#c9d2da;font-size:.75rem;margin-top:6px;text-align:center}
footer{padding:40px 0 64px;color:#5b6670;font-size:.9rem}footer a{color:var(--navy)}
</style></head><body>
<header><div class="wrap"><h1 style="margin:0">${inline('krish-logo-gold.svg').replace('aria-hidden="true" ', 'role="img" aria-label="Krish Consultancy logo" ')}</h1>
<p>The feather K. Bodoni's capital K, whose hairline arm has become a peacock-feather quill.</p></div></header>
<main>
<section><div class="wrap idea"><div>${construction}</div><div><h2>The idea</h2><ol>
<li><b>Krish, for Krishna.</b> The peacock feather (mor pankh) he wears is the brand's oldest sign, and it stays at the heart of the mark.</li>
<li><b>Built from the type.</b> The K is the K of Bodoni Moda, the site's headline face. Its own hairline arm becomes the quill, so the mark and the word KRISH are one drawing.</li>
<li><b>Cleared for takeoff.</b> The quill climbs at the arm's own ${deg}° and lifts the eye above the cap line, like a plane leaving the runway.</li>
<li><b>Two offices.</b> Two hairline rings around the eye stand for Nairobi and Anand. They are drawn like the engraved lines on a passport page.</li></ol></div></div></section>
<section><div class="wrap"><h2>Logo files</h2><div class="grid">
${tile('krish-logo-gold.svg', palette.navy, 'Logo, gold on navy', ' <a href="krish-logo-gold-1600.png" download>PNG</a>')}
${tile('krish-logo-navy.svg', '#fff', 'Logo, navy on light', ' <a href="krish-logo-navy-1600.png" download>PNG</a>')}
${tile('krish-logo-mono.svg', '#fff', 'Logo, one colour')}
${tile('krish-mark-gold.svg', palette.navy, 'Mark, gold on navy')}
${tile('krish-mark-navy.svg', '#fff', 'Mark, navy on light')}
${tile('krish-mark-mono.svg', '#fff', 'Mark, one colour')}
${tile('krish-seal-gold.svg', palette.navy, 'Seal, gold')}
${tile('krish-seal-navy.svg', palette.ivory, 'Seal, navy')}
${tile('krish-seal-stamp.svg', palette.ivory, 'Seal as a rubber stamp')}
${tile('krish-icon.svg', '#e9e4d8', 'App icon', ' <a href="../icon-512.png" download>PNG</a>')}
</div></div></section>
<section><div class="wrap"><h2>Colours</h2><ul class="swatches">
${sw('Navy', palette.navy, 'The ground: header, footer, cover')}${sw('Gold', palette.gold, 'The logo on navy')}${sw('Ivory', palette.ivory, 'Paper', false)}
${sw('Bronze', palette.bronze, 'Feather, outer eye')}${sw('Teal', palette.teal, 'Feather, eye')}${sw('Aqua', palette.aqua, 'Feather, inner eye')}${sw('Deep blue', palette.core, 'Feather, pupil')}${sw('Stamp red', palette.stamp, 'The seal as a stamp')}
</ul></div></section>
<section><div class="wrap"><h2>Type</h2><p><b>KRISH</b> is Bodoni Moda, weight 800, optical size 11. <b>CONSULTANCY</b> is IBM Plex Mono 500, spaced to the exact width of KRISH. Both are free fonts under the SIL Open Font License. In the files the letters are outlines, so no font needs to be installed.</p></div></section>
<section><div class="wrap"><h2>Small sizes</h2><div class="sizes">
${[16, 32, 48, 180].map((s) => `<div><img src="${s === 180 ? '../apple-touch-icon.png' : s === 32 ? '../favicon-32.png' : 'krish-icon.svg'}" width="${Math.min(s, 96)}" height="${Math.min(s, 96)}" alt=""><span>${s}px</span></div>`).join('')}
</div><p>Below about 60px tall, the logo uses its small-size drawing: a bigger eye and a heavier quill, without the two rings. The favicon and the app icon use it too.</p></div></section>
<section><div class="wrap rules">
<div><h3>Give it room</h3><p>Keep clear space round the logo at least the height of the word CONSULTANCY.</p></div>
<div><h3>Two grounds</h3><p>Gold on navy, or navy on ivory or white. Use the one-colour files for single-colour printing, embroidery or engraving.</p></div>
<div><h3>Leave it as drawn</h3><p>Don't stretch it, recolour the feather, add shadows or set the words in another font.</p></div>
</div></section>
</main>
<footer><div class="wrap">Krish Consultancy logo, drawn for <a href="../">the Krish Consultancy website</a>. All files are made by <code>scripts/make-logo.mjs</code>.</div></footer>
</body></html>
`;
writeFileSync(brand + 'index.html', sheet);

console.log(`Wrote ${Object.keys(files).length} SVGs and the brand sheet to public/brand, src/data/logo.json, icons and og.jpg`);
