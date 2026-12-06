// Builds every Krish Consultancy logo file from one drawing.
//
// The logo, drawn after the firm's own design (scripts/logo/reference-k.jpg): a
// gold serif K with a peacock feather (mor pankh: Krish, for Krishna, who wears
// one in his hair) laid across it, its eye on the stem and its quill running
// down across the leg. The name sits under it in Plus Jakarta Sans Regular,
// tracked open, with a strip of flags underneath:
// Kenya, where the firm is based, then five of the countries it does visas
// for. The drawing is in scripts/logo/mark.mjs; the lettering is outlined
// (scripts/logo/type.json), so no file needs a web font.
//
//   node scripts/make-logo.mjs
//
// Writes public/brand/* (the logo files and the brand sheet), src/data/logo.json
// (the drawings for the site's BrandLogo, BrandMark and LogoDefs), the feather
// for the page change (src/assets/feather.svg), the favicons, the app icons and
// the share image (public/og.jpg).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { FLAGS, flags, goldGradient, mark } from './logo/mark.mjs';

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const trim = (d) => d.replace(/-?\d+\.\d+/g, (m) => String(Math.round(+m * 10) / 10));
const type = JSON.parse(readFileSync(root('scripts/logo/type.json'), 'utf8'), (k, v) => (k === 'd' && typeof v === 'string' ? trim(v) : v));
const N = type.name; // the name outlined at cap height 100

export const palette = {
  navy: '#0b2940', gold: '#e2b65c', ivory: '#f6f2ea', mist: '#c4d1de', slate: '#3f5165', stamp: '#9b2f2f',
  name: '#ecc977', // the name on navy: the K's foil at its lightest
};
const r = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;
const flagOutline = { navy: 'rgba(255,255,255,.35)', light: 'rgba(11,41,64,.2)' };
const nameInk = { navy: palette.name, light: palette.navy };

// ---------- Lockups ----------
// Every lockup is drawn in the mark's units (the K's cap height is 1000).
const nameW = N.inkRight - N.inkLeft;
const nameAt = (x, y, s, fill) => `<path transform="translate(${r(x - N.inkLeft * s)} ${r(y)}) scale(${s})" d="${N.d}" fill="${fill}"/>`;
const union = (boxes, pad) => {
  const x0 = Math.min(...boxes.map((b) => b[0])), y0 = Math.min(...boxes.map((b) => b[1]));
  const x1 = Math.max(...boxes.map((b) => b[0] + b[2])), y1 = Math.max(...boxes.map((b) => b[1] + b[3]));
  return [r(x0 - pad), r(y0 - pad), r(x1 - x0 + 2 * pad), r(y1 - y0 + 2 * pad)];
};

// Stacked, as on a sign or a card: the mark, the name centred under the K, the
// flags under the name.
function stacked({ tone = 'navy', withFlags = true, id = 'st', ink = '#000' } = {}) {
  const m = mark({ tone, id: id + 'm', ink, ground: '#fff' });
  const s = 0.88, cx = 500, top = 1150; // name cap 88, its cap top 150 under the baseline
  const w = nameW * s, x = cx - w / 2;
  let defs = m.defs, body = m.body + nameAt(x, top, s, tone === 'mono' ? ink : nameInk[tone]);
  const boxes = [m.box, [x, top + N.top * s, w, (N.bottom - N.top) * s]];
  if (withFlags) {
    const f = flags({ width: w * 0.62, id: id + 'f', outline: flagOutline[tone] });
    const fy = top + 100 * s + 78;
    defs += f.defs; body += `<g transform="translate(${r(cx - f.w / 2)} ${r(fy)})">${f.body}</g>`;
    boxes.push([cx - f.w / 2, fy, f.w, f.h]);
  }
  return { defs, body, box: union(boxes, 50) };
}

// Wide, as in the website header: the mark, then the name with the flags
// under it, the strip as wide as the name.
function wide({ tone = 'navy', detail = 'full', id = 'wd' } = {}) {
  const m = mark({ tone, detail, id: id + 'm' });
  const s = 3, x = m.box[0] + m.box[2] + 60, top = 190; // name cap 300
  const f = flags({ width: nameW * s, id: id + 'f', outline: flagOutline[tone] });
  const fy = top + N.bottom * s + 50;
  return {
    defs: m.defs + f.defs,
    body: m.body + nameAt(x, top, s, nameInk[tone]) + `<g transform="translate(${r(x)} ${r(fy)})">${f.body}</g>`,
    box: union([m.box, [x, top + N.top * s, nameW * s, (N.bottom - N.top) * s], [x, fy, f.w, f.h]], 40),
  };
}

// ---------- The seal ----------
// KRISH CONSULTANCY over the top, NAIROBI · WORLDWIDE upright along the bottom,
// the mark in one ink in the middle. ground: the colour it is printed on, for
// the keylines that keep the feather apart from the K.
function seal({ ink = palette.gold, ground = palette.navy, id = 'kcs' } = {}) {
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
  const m = mark({ tone: 'mono', detail: 'small', ink, ground, id });
  const s = r2(200 / Math.max(m.box[2], m.box[3]) * 1000) / 1000;
  const mcx = m.box[0] + m.box[2] / 2, mcy = m.box[1] + m.box[3] / 2;
  return `<g fill="none" stroke="${ink}"><circle cx="${C}" cy="${C}" r="192" stroke-width="5"/><circle cx="${C}" cy="${C}" r="183.5" stroke-width="1.4"/>` +
    `<circle cx="${C}" cy="${C}" r="141" stroke-width="1.4"/><circle cx="${C}" cy="${C}" r="134.5" stroke-width="4"/></g>` +
    `<g fill="${ink}">${arc(type.sealTop, false)}${arc(type.sealBottom, true)}` +
    `<path d="M${C - mid - 4} ${C}l4-4 4 4-4 4ZM${C + mid - 4} ${C}l4-4 4 4-4 4Z"/></g>` +
    `<defs>${m.defs}</defs><g transform="translate(${r2(C - mcx * s)} ${r2(C - mcy * s + 4)}) scale(${s})">${m.body}</g>`;
}

const svg = (viewBox, body, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.join(' ')}"${extra}>${body}</svg>\n`;
const titled = (t, { defs, body }) => `<title>${t}</title><defs>${defs}</defs>${body}`;

// ---------- Files ----------
const brand = root('public/brand/');
rmSync(brand, { recursive: true, force: true });
mkdirSync(brand, { recursive: true });
const NAME = 'Krish Consultancy';
const WITH_FLAGS = `Krish Consultancy: ${FLAGS.map(([, n]) => n).join(', ')}`;
const sq = ([x, y, w, h], pad = 0) => { const s = Math.max(w, h); return [r(x - (s - w) / 2 - pad), r(y - (s - h) / 2 - pad), r(s + 2 * pad), r(s + 2 * pad)]; };
const lock = { navy: stacked(), light: stacked({ tone: 'light', id: 'sl' }) };
const plain = { navy: stacked({ withFlags: false, id: 'pn' }), light: stacked({ tone: 'light', withFlags: false, id: 'pl' }), mono: stacked({ tone: 'mono', withFlags: false, id: 'pm' }) };
const wides = { navy: wide(), light: wide({ tone: 'light', id: 'wl' }) };
const marks = { navy: mark({ id: 'mk' }), light: mark({ tone: 'light', id: 'ml' }), mono: mark({ tone: 'mono', id: 'mm' }) };
const strip = flags({ width: 1200, id: 'fs', outline: 'rgba(11,41,64,.2)' });
const files = {
  'krish-logo-on-navy.svg': svg(lock.navy.box, titled(WITH_FLAGS, lock.navy)),
  'krish-logo-on-light.svg': svg(lock.light.box, titled(WITH_FLAGS, lock.light)),
  'krish-logo-wide-on-navy.svg': svg(wides.navy.box, titled(WITH_FLAGS, wides.navy)),
  'krish-logo-wide-on-light.svg': svg(wides.light.box, titled(WITH_FLAGS, wides.light)),
  'krish-logo-no-flags-on-navy.svg': svg(plain.navy.box, titled(NAME, plain.navy)),
  'krish-logo-no-flags-on-light.svg': svg(plain.light.box, titled(NAME, plain.light)),
  'krish-logo-mono.svg': svg(plain.mono.box, titled(NAME, plain.mono)),
  'krish-mark.svg': svg(sq(marks.navy.box, 20), titled(NAME, marks.navy)),
  'krish-mark-light.svg': svg(sq(marks.light.box, 20), titled(NAME, marks.light)),
  'krish-mark-mono.svg': svg(sq(marks.mono.box, 20), titled(NAME, marks.mono)),
  'krish-flags.svg': svg([-6, -6, strip.w + 12, strip.h + 12], titled(`Flags: ${FLAGS.map(([, n]) => n).join(', ')}`, strip)),
  'krish-seal-gold.svg': svg([0, 0, 400, 400], `<title>${NAME}, Nairobi, worldwide</title>` + seal({ ink: palette.gold, ground: palette.navy, id: 'sg' })),
  'krish-seal-navy.svg': svg([0, 0, 400, 400], `<title>${NAME}, Nairobi, worldwide</title>` + seal({ ink: palette.navy, ground: palette.ivory, id: 'sn' })),
  'krish-seal-stamp.svg': svg([0, 0, 400, 400], `<title>${NAME}, Nairobi, worldwide</title>` + seal({ ink: palette.stamp, ground: palette.ivory, id: 'ss' })),
};

// App icon and favicons: the mark on a navy square. Small icons get the
// tiny drawing (fewer, broader strands and a bigger eye).
const icon = (detail, rounded, pad = 90) => {
  const m = mark({ detail, id: 'ic' + detail });
  const box = sq(m.box, pad);
  return svg(box, `<defs>${m.defs}</defs><rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}"${rounded ? ` rx="${r(box[2] * 0.22)}"` : ''} fill="${palette.navy}"/>${m.body}`);
};
files['krish-icon.svg'] = icon('small', true);
for (const [name, body] of Object.entries(files)) writeFileSync(brand + name, body);

// The drawings for the website. LogoDefs draws the mark, both gold gradients
// and the flag strip once per page; BrandLogo and BrandMark <use> them. CSS
// picks the K's foil (--kc-dk, --kc-lt) and the colour of the gold strands and
// the quill (--kc-gs, --kc-q), so one drawing serves navy and light grounds;
// the flags' hairline is --kc-fo.
const site = mark({ detail: 'small', id: 'kc-m', cssTone: true });
const siteFlags = flags({ width: 600, id: 'kc-f', outline: 'var(--kc-fo,rgba(255,255,255,.35))' });
mkdirSync(root('src/data'), { recursive: true });
writeFileSync(root('src/data/logo.json'), JSON.stringify({
  gold: goldGradient('kc-gold'), goldLight: goldGradient('kc-gold-light', true),
  mark: { viewBox: site.box.join(' '), defs: site.defs, body: site.body },
  flags: { viewBox: `0 0 ${siteFlags.w} ${siteFlags.h}`, defs: siteFlags.defs, body: siteFlags.body, names: FLAGS.map(([, n]) => n) },
}) + '\n');

// The feather alone, turned to lean forward, for the website's page change: it
// sweeps across the screen drawing the navy curtain behind it (Base.astro).
const sweep = mark({ withK: false, angle: 60, id: 'kc-w' });
{
  const [x, y, w, h] = sweep.box;
  mkdirSync(root('src/assets'), { recursive: true });
  writeFileSync(root('src/assets/feather.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${Math.round(w)}" height="${Math.round(h)}"><defs>${sweep.defs}</defs>${sweep.body}</svg>\n`);
}

// ---------- Raster icons ----------
const png = (svgText, size) => sharp(Buffer.from(svgText), { density: 72 * Math.max(1, size / 64) }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
const pub = (p) => root(`public/${p}`);
writeFileSync(pub('favicon-32.png'), await png(icon('tiny', true, 40), 32));
writeFileSync(pub('apple-touch-icon.png'), await png(icon('small', false), 180)); // iOS rounds the corners itself
writeFileSync(pub('icon-512.png'), await png(icon('small', false), 512));
for (const s of ['on-navy', 'on-light', 'wide-on-navy']) {
  writeFileSync(brand + `krish-logo-${s}-1600.png`, await sharp(Buffer.from(files[`krish-logo-${s}.svg`]), { density: 72 * 3 }).resize({ width: 1600 }).png({ compressionLevel: 9 }).toBuffer());
}

// favicon.ico: PNG images inside an ICO container (16, 32, 48).
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => png(icon(s === 48 ? 'small' : 'tiny', true, s === 16 ? 10 : 40), s)));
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
// The photo on the right, faded into navy; the wide logo with its flags, the
// home page's headline and the seal pressed on like a stamp; a guilloché
// rosette behind the type.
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
const ogLock = wide({ id: 'og' });
const lockW = 470, lockScale = lockW / ogLock.box[2];
const og = type.og;
const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><linearGradient id="fade" x1="0" x2="1"><stop offset="0.4" stop-color="${palette.navy}"/><stop offset="0.72" stop-color="${palette.navy}" stop-opacity="0.35"/><stop offset="1" stop-color="${palette.navy}" stop-opacity="0"/></linearGradient>${ogLock.defs}</defs>
<rect width="${W}" height="${H}" fill="url(#fade)"/>
${rosette(250, 470, 420)}
<g transform="translate(${r(70 - ogLock.box[0] * lockScale)} ${r(56 - ogLock.box[1] * lockScale)}) scale(${r2(lockScale * 10000) / 10000})">${ogLock.body}</g>
<g transform="translate(76 300)" fill="${palette.ivory}">${og.lines.map((ln, i) => `<g transform="translate(0 ${r2(i * og.lead)})">${ln.map((run) => `<path transform="translate(${run.x} 0)" d="${run.d}"${run.gold ? ` fill="${palette.gold}"` : ''}/>`).join('')}</g>`).join('')}</g>
<g transform="translate(1004 456) rotate(-12) translate(-104 -104) scale(0.52)" opacity="0.94">${seal({ ink: palette.gold, ground: palette.navy, id: 'og-seal' })}</g>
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
// Inline a file into the page, with its ids made unique on the page.
const inline = (file, attrs = 'aria-hidden="true"') => {
  const n = ++uid;
  return files[file].replace(/<title>.*?<\/title>/, '').replace('<svg ', `<svg ${attrs} `).replace(/(id="|url\(#|href="#)([\w-]+)/g, `$1$2-${n}`);
};
// How the mark is built: the light mark with three labelled leaders.
const con = mark({ tone: 'light', id: 'con' });
const guide = `stroke="${palette.stamp}" stroke-width="3" fill="none"`;
const label = (x, y, t, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="ui-monospace, Menlo, monospace" font-size="30" letter-spacing="2" fill="${palette.stamp}">${t}</text>`;
const conBox = [con.box[0] - 30, con.box[1] - 40, 2300, con.box[3] + 80];
const construction = svg(conBox,
  `<defs>${con.defs}</defs>${con.body}` +
  `<path d="M279 430L1140 205H1180" ${guide}/>` + label(1200, 215, 'THE EYE OF THE FEATHER SITS ON THE STEM') +
  `<path d="M900 4L1140 455H1180" ${guide}/>` + label(1200, 465, 'A GOLD SERIF K: HEAVY STEM, HAIRLINE ARM') +
  `<path d="M585 870L1140 705H1180" ${guide}/>` + label(1200, 715, 'THE QUILL RUNS DOWN ACROSS THE LEG') +
  `<path d="M990 1000L1140 945H1180" ${guide}/>` + label(1200, 955, 'THE LEG ENDS IN A BROAD FOOT'),
  ' role="img" aria-label="How the mark is built: a gold serif K with a heavy stem and a hairline arm, its leg ending in a broad foot; a peacock feather laid across it, its eye on the stem and its quill running down across the leg."');
const tile = (file, bg, name, extra = '') => `<figure class="tile" style="background:${bg}"><div class="tile__art"><img src="${file}" alt="" loading="lazy"></div><figcaption><span>${name}</span><a href="${file}" download>SVG</a>${extra}</figcaption></figure>`;
const sw = (name, hex, note, light = false) => `<li style="--c:${hex}"><span class="chip${light ? ' chip--light' : ''}"></span><b>${name}</b><code>${hex}</code><small>${note}</small></li>`;
const sheet = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Krish Consultancy logo and brand files</title>
<meta name="description" content="The Krish Consultancy logo: a gold K with a peacock feather across it, its colours, its type, and every logo file to download.">
<meta name="robots" content="noindex"><link rel="icon" href="../favicon.ico" sizes="any">
<style>
:root{--navy:${palette.navy};--gold:${palette.gold};--ivory:${palette.ivory};--ink:#14212b}
*{box-sizing:border-box}body{margin:0;background:var(--ivory);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
.wrap{max-width:1120px;margin:0 auto;padding:0 28px}
header{background:var(--navy);padding:64px 0 56px}
header h1{margin:0}header svg{display:block;height:auto;width:min(420px,100%)}
header p{color:#c4d1de;max-width:56ch;margin:28px 0 0;font-size:1.1rem}
h2{font:600 .78rem/1 ui-monospace,Menlo,monospace;letter-spacing:.22em;text-transform:uppercase;color:#7a5813;margin:0 0 18px}
section{padding:64px 0;border-bottom:1px solid #d9d2c3}
.con svg{width:100%;height:auto;background:#fff;border-radius:14px;margin-bottom:36px;padding:24px}
.con ol{margin:0;padding-left:1.2em;columns:2 300px;column-gap:48px}.con li{margin:0 0 .8em;break-inside:avoid}
.grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.tile{margin:0;border-radius:14px;overflow:hidden;border:1px solid #0001}
.tile__art{height:230px;display:grid;place-items:center;padding:26px}.tile__art img{max-width:100%;max-height:178px;width:auto;height:auto}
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
<header><div class="wrap"><h1>${inline('krish-logo-on-navy.svg', `role="img" aria-label="${WITH_FLAGS}"`)}</h1>
<p>A gold K with a peacock feather across it, drawn after the firm's own design.</p></div></header>
<main>
<section><div class="wrap con"><h2>The idea</h2>${construction}<ol>
<li><b>Krish, for Krishna.</b> The peacock feather (mor pankh) he wears in his hair is the brand's oldest sign.</li>
<li><b>The firm's own K.</b> A high-contrast gold capital in the manner of a Roman inscription, as in the firm's own design: a heavy stem, a hairline arm and a leg that ends in a broad foot.</li>
<li><b>The feather as it grows.</b> The eye sits on the stem: gold, a ring of teal, then blue round a dark heart. The strands rise round it like a flame and sweep back along the quill, which runs down across the leg. They were traced from the firm's design, so they follow its lines.</li>
<li><b>The flags are a strip of their own.</b> Under the name sit six flags: Kenya, where the firm is based, then ${FLAGS.slice(1).map(([, n]) => n).join(', ')}, countries it does visas for. They are not part of the mark. Most countries do not allow national flags in a registered trademark (Paris Convention, Article 6ter), so register the mark and the name without them: use the no-flags files.</li></ol></div></section>
<section><div class="wrap"><h2>Logo files</h2><div class="grid">
${tile('krish-logo-on-navy.svg', palette.navy, 'Logo with flags, on navy', ' <a href="krish-logo-on-navy-1600.png" download>PNG</a>')}
${tile('krish-logo-on-light.svg', '#fff', 'Logo with flags, on light', ' <a href="krish-logo-on-light-1600.png" download>PNG</a>')}
${tile('krish-logo-wide-on-navy.svg', palette.navy, 'Wide, as in the header', ' <a href="krish-logo-wide-on-navy-1600.png" download>PNG</a>')}
${tile('krish-logo-wide-on-light.svg', '#fff', 'Wide, on light')}
${tile('krish-logo-no-flags-on-navy.svg', palette.navy, 'No flags, on navy (trademark)')}
${tile('krish-logo-no-flags-on-light.svg', '#fff', 'No flags, on light (trademark)')}
${tile('krish-logo-mono.svg', '#fff', 'One colour')}
${tile('krish-mark.svg', palette.navy, 'Mark on navy')}
${tile('krish-mark-light.svg', '#fff', 'Mark on light')}
${tile('krish-mark-mono.svg', '#fff', 'Mark, one colour')}
${tile('krish-flags.svg', '#fff', 'The flag strip')}
${tile('krish-seal-gold.svg', palette.navy, 'Seal, gold')}
${tile('krish-seal-navy.svg', palette.ivory, 'Seal, navy')}
${tile('krish-seal-stamp.svg', palette.ivory, 'Seal as a rubber stamp')}
${tile('krish-icon.svg', '#e9e4d8', 'App icon', ' <a href="../icon-512.png" download>PNG</a>')}
</div></div></section>
<section><div class="wrap"><h2>Colours</h2><ul class="swatches">
${sw('Navy', palette.navy, 'The ground: header, footer, cover')}${sw('Gold', '#e4ba64', 'The K, on navy (a foil gradient, #f7df9c to #d2a14b)')}${sw('Deep gold', '#b98a32', 'The K on light grounds')}${sw('Ivory', palette.ivory, 'Paper', true)}
${sw('Name gold', palette.name, 'The name on navy')}${sw('Teal', '#23857e', 'Feather strands')}${sw('Green', '#4e9a70', 'Feather strands')}${sw('Blue', '#3a66a6', 'Feather strands')}
${sw('Eye gold', '#dcb256', 'The eye, with fine lines')}${sw('Eye blue', '#5399b3', 'The ring round the heart')}${sw('Eye heart', '#0d2445', 'The dark heart of the eye')}${sw('Stamp red', palette.stamp, 'The seal as a stamp')}
</ul></div></section>
<section><div class="wrap"><h2>Type</h2><p><b>Krish Consultancy</b> is Plus Jakarta Sans Regular (400), tracked out 0.045 em: gold on navy, navy on light. The website sets its headings in Plus Jakarta Sans and its reading text in Inter. Both are free fonts under the SIL Open Font License. In the logo files the letters are outlines, so no font needs to be installed.</p></div></section>
<section><div class="wrap"><h2>Small sizes</h2><div class="sizes">
${[16, 32, 48, 180].map((s) => `<div><img src="${s === 180 ? '../apple-touch-icon.png' : s === 32 ? '../favicon-32.png' : 'krish-icon.svg'}" width="${Math.min(s, 96)}" height="${Math.min(s, 96)}" alt=""><span>${s}px</span></div>`).join('')}
</div><p>Under about 120px tall, as in the website header, the mark has a small-size drawing with fewer, broader strands. Favicons use a tiny drawing with fewer strands still and a plainer eye.</p></div></section>
<section><div class="wrap rules">
<div><h3>Give it room</h3><p>Keep clear space round the logo at least the height of the eye of the feather.</p></div>
<div><h3>Two grounds</h3><p>The navy version on navy or dark photos, the light version on white or ivory. Use the one-colour files for single-colour printing, embroidery or engraving.</p></div>
<div><h3>Leave it as drawn</h3><p>Don't stretch it, move the feather, recolour it, add shadows, set the name in another font or put flags inside the mark.</p></div>
</div></section>
</main>
<footer><div class="wrap">Krish Consultancy logo, drawn for <a href="../">the Krish Consultancy website</a>. All files are made by <code>scripts/make-logo.mjs</code>; the flags are from <a href="https://github.com/lipis/flag-icons">flag-icons</a> (MIT).</div></footer>
</body></html>
`;
writeFileSync(brand + 'index.html', sheet);

console.log(`Wrote ${Object.keys(files).length} SVGs, 3 PNGs and the brand sheet to public/brand, src/data/logo.json, icons and og.jpg`);
