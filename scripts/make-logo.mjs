// Builds every Krish Consultancy logo file from the client's own logo.
//
// The logo is the firm's own design, used as it is: scripts/logo/client-logo.jpg
// (1600 x 1600, as the client sent it). A gold serif K with a peacock feather
// (mor pankh: Krish, for Krishna, who wears one in his hair) laid across it,
// and "Krish Consultancy" under it in Montserrat Regular, on navy. Nothing is
// redrawn: the K and feather, and the name, are lifted off their navy
// (scripts/logo/client.mjs), so the website can set them on its own navy.
//
//   npm run logo
//
// Writes:
//   public/logo/*.webp         the K and feather, and the whole logo, clear
//                              around them, for the website
//   src/data/logo.json         their sizes, and the flag strip for the header
//   src/assets/fonts/kc-logo.woff2   Montserrat SemiBold, only the name's letters
//   public/brand/*             the brand sheet and the files to download
//   the favicons, the app icons and the share image (public/og.jpg)
//   src/assets/feather.svg     the feather that sweeps across on a page change
//                              (drawn, scripts/logo/mark.mjs)
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { CLIENT, GROUND, PARTS, unblend } from './logo/client.mjs';
import { FLAGS, flags, mark } from './logo/mark.mjs';

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const pub = (p) => root(`public/${p}`);
const r = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;
const trim = (d) => d.replace(/-?\d+\.\d+/g, (m) => String(Math.round(+m * 10) / 10));
const type = JSON.parse(readFileSync(root('scripts/logo/type.json'), 'utf8'), (k, v) => (k === 'd' && typeof v === 'string' ? trim(v) : v));

export const palette = {
  navy: '#0b2940', // the website's navy
  ground: '#' + GROUND.map((c) => Math.round(c).toString(16).padStart(2, '0')).join(''), // the navy of the client's logo: #0c254f
  gold: '#e2b65c', ivory: '#f6f2ea', slate: '#3f5165',
};

// ---------- The parts, lifted off their navy ----------
const art = {
  mark: await unblend(PARTS.mark), // the K and the feather
  name: await unblend(PARTS.name), // Krish Consultancy
  logo: await unblend(PARTS.logo), // both, as the client set them
};
// The name's capitals in the image: 82px tall, their tops 4px into art.name.
const NAME_CAP = 82, NAME_CAP_TOP = 4;

// ---------- The website ----------
// The mark at the heights the pages ask for (BrandLogo picks from them).
const HEIGHTS = [48, 96, 144, 192, 288];
const logoDir = pub('logo/');
rmSync(logoDir, { recursive: true, force: true });
mkdirSync(logoDir, { recursive: true });
for (const h of HEIGHTS) {
  await sharp(art.mark.buffer).resize({ height: h, kernel: 'lanczos3' })
    .webp({ quality: 90, alphaQuality: 100, effort: 6, smartSubsample: true })
    .toFile(logoDir + `mark-${h}.webp`);
}
// The whole logo, as the client set it, for the About page.
await sharp(art.logo.buffer).resize({ width: 480, kernel: 'lanczos3' })
  .webp({ quality: 90, alphaQuality: 100, effort: 6, smartSubsample: true })
  .toFile(logoDir + 'logo-480.webp');
// The flag strip under the name in the header: Kenya, where the firm is
// based, then five of the countries it does visas for. LogoDefs draws it once
// per page and BrandLogo <use>s it; its hairline is --kc-fo.
const siteFlags = flags({ width: 600, id: 'kc-f', outline: 'var(--kc-fo,rgba(255,255,255,.35))' });
mkdirSync(root('src/data'), { recursive: true });
writeFileSync(root('src/data/logo.json'), JSON.stringify({
  mark: { width: art.mark.width, height: art.mark.height, heights: HEIGHTS },
  flags: { viewBox: `0 0 ${siteFlags.w} ${siteFlags.h}`, defs: siteFlags.defs, body: siteFlags.body, names: FLAGS.map(([, n]) => n) },
}) + '\n');

// The name's typeface: Montserrat (SIL Open Font License), as in the client's
// logo, in SemiBold so the name reads clearly on screen (the client asked for it
// to stand out), cut down to the letters of the name: a few kilobytes.
const montserrat = root('node_modules/@fontsource/montserrat/files/montserrat-latin-600-normal.woff2');
const fontOut = root('src/assets/fonts/kc-logo.woff2');
try {
  execFileSync('pyftsubset', [montserrat, '--text=Krish Consultancy', '--flavor=woff2', `--output-file=${fontOut}`, '--layout-features=kern', '--no-hinting', '--desubroutinize']);
  copyFileSync(root('node_modules/@fontsource/montserrat/LICENSE'), root('src/assets/fonts/kc-logo-LICENSE.txt'));
} catch {
  if (!existsSync(fontOut)) throw new Error('Needs pyftsubset (pip install fonttools brotli) to cut the logo font');
  console.warn('pyftsubset not found: kept the logo font as it is');
}

// The feather alone, turned to lean forward, for the website's page change: it
// sweeps across the screen drawing the navy curtain behind it (Base.astro).
const sweep = mark({ withK: false, angle: 60, id: 'kc-w' });
{
  const [x, y, w, h] = sweep.box;
  mkdirSync(root('src/assets'), { recursive: true });
  writeFileSync(root('src/assets/feather.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${Math.round(w)}" height="${Math.round(h)}"><defs>${sweep.defs}</defs>${sweep.body}</svg>\n`);
}

// ---------- Icons ----------
// The client's K and feather on the logo's own navy, in a square. side: the
// square's side in the image's pixels.
const roundCorners = (size, radius) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#fff"/></svg>`);
const icon = async (size, { side, round = 0 }) => {
  const ground = sharp({ create: { width: side, height: side, channels: 4, background: palette.ground } })
    .composite([{ input: art.mark.buffer, left: Math.round((side - art.mark.width) / 2), top: Math.round((side - art.mark.height) / 2) }]);
  let img = sharp(await ground.png().toBuffer()).resize(size, size, { kernel: 'lanczos3' });
  if (size <= 48) img = img.sharpen({ sigma: 0.5 });
  if (!round) return img.flatten({ background: palette.ground }).png({ compressionLevel: 9 }).toBuffer();
  return sharp(await img.png().toBuffer()).composite([{ input: roundCorners(size, r(size * round)), blend: 'dest-in' }]).png({ compressionLevel: 9 }).toBuffer();
};
const TIGHT = 940, ROOMY = 1160; // the K and feather fill 93% or 76% of the square
writeFileSync(pub('favicon-32.png'), await icon(32, { side: TIGHT, round: 0.12 }));
writeFileSync(pub('apple-touch-icon.png'), await icon(180, { side: ROOMY })); // iOS rounds the corners itself
writeFileSync(pub('icon-512.png'), await icon(512, { side: ROOMY }));

// favicon.ico: PNG images inside an ICO container (16, 32, 48).
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => icon(s, { side: TIGHT, round: 0.12 })));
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

// ---------- The flags and the wide logo ----------
// The flag strip under the name (Kenya, then the visa countries), drawn at a
// width in pixels, with the light hairline it has on navy.
async function flagStrip(width) {
  const f = flags({ width: 600, id: 'rf', outline: 'rgba(255,255,255,.35)' });
  const svgText = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f.w} ${f.h}" width="${f.w}" height="${f.h}"><defs>${f.defs}</defs>${f.body}</svg>`;
  return sharp(Buffer.from(svgText), { density: Math.ceil(72 * Math.max(1, width / 600) * 2) }).resize({ width, kernel: 'lanczos3' }).png().toBuffer({ resolveWithObject: true });
}

// The name beside the mark, as in the website header: its capitals 0.28 of the
// mark's height. Without flags the capitals are centred on the mark; with
// them, the name and the strip under it (as wide as the name) together.
// Made of the client's own pixels.
async function wideLogo(markH, { background, withFlags = false } = {}) {
  const gap = Math.round(markH * 0.2);
  const s = (markH * 0.28) / NAME_CAP;
  const m = await sharp(art.mark.buffer).resize({ height: markH, kernel: 'lanczos3' }).toBuffer({ resolveWithObject: true });
  const n = await sharp(art.name.buffer).resize({ width: Math.round(art.name.width * s), kernel: 'lanczos3' }).toBuffer({ resolveWithObject: true });
  const f = withFlags ? await flagStrip(n.info.width) : null;
  const rowGap = Math.round(markH * 0.08);
  const nameTop = f
    ? Math.round((markH - (n.info.height + rowGap + f.info.height)) / 2)
    : Math.round(markH / 2 - (NAME_CAP_TOP + NAME_CAP / 2) * s);
  const flagTop = f ? nameTop + n.info.height + rowGap : 0;
  const y0 = Math.min(0, nameTop); // if the name and flags are taller than the mark
  const width = m.info.width + gap + n.info.width;
  const height = Math.max(markH, nameTop + n.info.height, f ? flagTop + f.info.height : 0) - y0;
  const pad = background ? Math.round(markH * 0.3) : 0;
  const x = pad + m.info.width + gap, y = pad - y0;
  const layers = [{ input: m.data, left: pad, top: y }, { input: n.data, left: x, top: y + nameTop }];
  if (f) layers.push({ input: f.data, left: x, top: y + flagTop });
  return sharp({ create: { width: width + 2 * pad, height: height + 2 * pad, channels: 4, background: background ?? { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(layers)
    .png({ compressionLevel: 9 });
}

// The client's logo with the flag strip under the name, as wide as the name.
// On the logo's navy it is the client's own square, the strip added; clear,
// it is the logo cut out with the strip under it.
const FLAG_GAP = 44; // under the name, in the image's pixels
const strip = await flagStrip(art.name.width);
const logoWithFlags = {
  navy: sharp(CLIENT).composite([{ input: strip.data, left: art.name.x, top: art.name.y + art.name.height + FLAG_GAP }]),
  clear: sharp({ create: { width: art.logo.width, height: art.name.y + art.name.height + FLAG_GAP + strip.info.height - art.logo.y, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: art.logo.buffer, left: 0, top: 0 }, { input: strip.data, left: art.name.x - art.logo.x, top: art.name.y + art.name.height + FLAG_GAP - art.logo.y }]),
};

// ---------- Share image (1200 x 630) ----------
// The photo on the right, faded into navy; the wide logo with its flags and
// the home page's headline, the client's slogan, over a guilloché rosette:
// "Your Dreams Are" in ivory, "Cleared For Takeoff" in the logo's gold, and
// from "For" the small gold plane climbing away on its white contrail, drawn
// as the CSS draws it (global.css, "The slogan").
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
const og = type.og;
// the plane of Slogan.astro (32 by 32), and where the CSS puts it and its
// contrail, in ems from the foot of the box that follows "For"
const PLANE = 'M30 16c0-1.1-1.4-1.7-3-1.7h-7.5L12.5 3.5H9.8l4.2 10.8H7.6L5 10.8H3.2L4.6 16l-1.4 5.2H5l2.6-3.5H14L9.8 28.5h2.7l7-10.8H27c1.6 0 3-.6 3-1.7Z';
const em = og.em, trailY = -(0.16 + 0.055 / 2) * em;
const flight = `<g transform="translate(${og.flight.x} ${r2(og.flight.line * og.lead + og.cap)})">
<rect x="0" y="${r2(trailY - 0.0275 * em)}" width="${r2(em)}" height="${r2(0.055 * em)}" rx="${r2(0.0275 * em)}" fill="url(#trail)" transform="rotate(-28 0 ${r2(trailY)})"/>
<path d="${PLANE}" fill="#ecc979" transform="translate(${r2(0.89 * em)} ${r2(-0.65 * em)}) rotate(-28) scale(${r2((0.52 * em) / 32)}) translate(-16 -16)"/>
</g>`;
const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><linearGradient id="fade" x1="0" x2="1"><stop offset="0.4" stop-color="${palette.navy}"/><stop offset="0.72" stop-color="${palette.navy}" stop-opacity="0.35"/><stop offset="1" stop-color="${palette.navy}" stop-opacity="0"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="0.27"><stop offset="0" stop-color="#d2ab5c"/><stop offset="0.38" stop-color="#f3dc98"/><stop offset="0.62" stop-color="${palette.gold}"/><stop offset="1" stop-color="#c99d4f"/></linearGradient>
<linearGradient id="trail" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.7" stop-color="#fff" stop-opacity="0.95"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#fade)"/>
${rosette(250, 470, 420)}
<g transform="translate(76 282)" fill="${palette.ivory}">${og.lines.map((ln, i) => `<g transform="translate(0 ${r2(i * og.lead)})">${ln.map((run) => `<path transform="translate(${run.x} 0)" d="${run.d}"${run.gold ? ' fill="url(#gold)"' : ''}/>`).join('')}</g>`).join('')}
${flight}</g>
</svg>`;
const photo = await sharp(root('public/images/hero-plane-1200.webp')).resize(780, H, { fit: 'cover', position: 'right' }).toBuffer();
const ogLogo = await (await wideLogo(118, { withFlags: true })).toBuffer();
await sharp({ create: { width: W, height: H, channels: 3, background: palette.navy } })
  .composite([{ input: photo, left: W - 780, top: 0 }, { input: Buffer.from(ogSvg), left: 0, top: 0 }, { input: ogLogo, left: 70, top: 52 }])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(pub('og.jpg'));

// ---------- Brand files (public/brand/) ----------
const brand = pub('brand/');
rmSync(brand, { recursive: true, force: true });
mkdirSync(brand, { recursive: true });
copyFileSync(CLIENT, brand + 'krish-consultancy-logo.jpg');
const files = {
  'krish-consultancy-logo-flags.jpg': logoWithFlags.navy.jpeg({ quality: 92, mozjpeg: true }),
  'krish-logo-flags-clear.png': logoWithFlags.clear.png({ compressionLevel: 9 }),
  'krish-logo-wide-flags-clear.png': await wideLogo(480, { withFlags: true }),
  'krish-logo-wide-flags-on-navy.png': await wideLogo(480, { withFlags: true, background: palette.ground }),
  'krish-logo-clear.png': sharp(art.logo.buffer).png({ compressionLevel: 9 }),
  'krish-logo-wide-clear.png': await wideLogo(480),
  'krish-logo-wide-on-navy.png': await wideLogo(480, { background: palette.ground }),
  'krish-mark-clear.png': sharp(art.mark.buffer).png({ compressionLevel: 9 }),
  'krish-name-clear.png': sharp(art.name.buffer).png({ compressionLevel: 9 }),
};
for (const [name, img] of Object.entries(files)) await img.toFile(brand + name);
// Small copies for the sheet itself.
// (the image's first column is a stray light line: leave the edge out)
await sharp(CLIENT).extract({ left: 3, top: 3, width: 1594, height: 1594 }).resize(720).jpeg({ quality: 86, mozjpeg: true }).toFile(brand + 'sheet-logo.jpg');
await sharp(art.logo.buffer).resize({ width: 520 }).webp({ quality: 90, alphaQuality: 100 }).toFile(brand + 'sheet-logo-clear.webp');
await (await wideLogo(140)).webp({ quality: 90, alphaQuality: 100 }).toFile(brand + 'sheet-wide.webp');
await (await wideLogo(140, { withFlags: true })).webp({ quality: 90, alphaQuality: 100 }).toFile(brand + 'sheet-wide-flags.webp');
await sharp(await logoWithFlags.navy.clone().toBuffer()).extract({ left: 3, top: 3, width: 1594, height: 1594 }).resize(720).jpeg({ quality: 86, mozjpeg: true }).toFile(brand + 'sheet-logo-flags.jpg');
await sharp(art.mark.buffer).resize({ height: 300 }).webp({ quality: 90, alphaQuality: 100 }).toFile(brand + 'sheet-mark.webp');
await sharp(art.name.buffer).resize({ width: 520 }).webp({ quality: 90, alphaQuality: 100 }).toFile(brand + 'sheet-name.webp');

// ---------- Brand sheet (public/brand/index.html) ----------
// One page with the logo, every file to download, the colours, the type and
// the rules. Not linked from the site's menus and not indexed.
const tile = (src, bg, name, links) => `<figure class="tile" style="background:${bg}"><div class="tile__art"><img src="${src}" alt="" loading="lazy"></div><figcaption><span>${name}</span>${links.map(([href, label]) => `<a href="${href}" download>${label}</a>`).join('')}</figcaption></figure>`;
const sw = (name, hex, note, light = false) => `<li style="--c:${hex}"><span class="chip${light ? ' chip--light' : ''}"></span><b>${name}</b><code>${hex}</code><small>${note}</small></li>`;
const sheet = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Krish Consultancy logo and brand files</title>
<meta name="description" content="The Krish Consultancy logo: a gold K with a peacock feather across it, its colours, its type, and every logo file to download.">
<meta name="robots" content="noindex"><link rel="icon" href="../favicon.ico" sizes="any">
<style>
:root{--navy:${palette.navy};--ground:${palette.ground};--gold:${palette.gold};--ivory:${palette.ivory};--ink:#14212b}
*{box-sizing:border-box}body{margin:0;background:var(--ivory);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
.wrap{max-width:1120px;margin:0 auto;padding:0 28px}
header{background:var(--ground);padding:56px 0}
header .wrap{display:grid;gap:32px;align-items:center}@media(min-width:760px){header .wrap{grid-template-columns:minmax(0,360px) 1fr}}
header h1{margin:0}header img{display:block;width:100%;height:auto;border-radius:6px}
header p{color:#c4d1de;max-width:52ch;margin:0;font-size:1.1rem}
h2{font:600 .78rem/1 ui-monospace,Menlo,monospace;letter-spacing:.22em;text-transform:uppercase;color:#7a5813;margin:0 0 18px}
section{padding:64px 0;border-bottom:1px solid #d9d2c3}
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
<header><div class="wrap"><h1><img src="sheet-logo.jpg" width="720" height="720" alt="Krish Consultancy"></h1>
<p>The firm's own logo: a gold K with a peacock feather across it, and the name under it in Montserrat. Krish, for Krishna, who wears the feather (mor pankh) in his hair.</p></div></header>
<main>
<section><div class="wrap"><h2>Logo files</h2><div class="grid">
${tile('sheet-logo.jpg', palette.ground, 'The logo as designed', [['krish-consultancy-logo.jpg', 'JPG']])}
${tile('sheet-logo-flags.jpg', palette.ground, 'The logo with the flags', [['krish-consultancy-logo-flags.jpg', 'JPG'], ['krish-logo-flags-clear.png', 'Clear PNG']])}
${tile('sheet-wide-flags.webp', palette.navy, 'Wide with the flags, as in the header', [['krish-logo-wide-flags-clear.png', 'PNG'], ['krish-logo-wide-flags-on-navy.png', 'On navy']])}
${tile('sheet-logo-clear.webp', palette.navy, 'The logo, clear background', [['krish-logo-clear.png', 'PNG']])}
${tile('sheet-wide.webp', palette.navy, 'Wide, without the flags', [['krish-logo-wide-clear.png', 'PNG'], ['krish-logo-wide-on-navy.png', 'On navy']])}
${tile('sheet-mark.webp', palette.navy, 'The K and feather', [['krish-mark-clear.png', 'PNG']])}
${tile('sheet-name.webp', palette.navy, 'The name', [['krish-name-clear.png', 'PNG']])}
${tile('../icon-512.png', '#e9e4d8', 'App icon', [['../icon-512.png', 'PNG']])}
</div><p>The files with a clear background are cut from the logo's navy, so they are made for navy and other dark grounds: the dark heart of the feather's eye and the shadows between its strands are see-through. On white or light grounds, use the logo as designed, on its navy square.</p>
<p>The flags under the name are Kenya, where the firm is based, then ${FLAGS.slice(1).map(([, n]) => n).join(', ')}, countries it does visas for. They are a strip of their own, not part of the logo: most countries do not allow national flags in a registered trademark (Paris Convention, Article 6ter), so register the logo without them.</p></div></section>
<section><div class="wrap"><h2>Colours</h2><ul class="swatches">
${sw('Logo navy', palette.ground, 'The ground of the logo')}${sw('Website navy', palette.navy, 'Header, footer, cover')}${sw('K gold', '#e4bb64', 'The K, a foil from #f3d791 to #d8aa51')}${sw('Name gold', '#f1d892', 'The name, from #cfa959 at the ends to #f1d892 in the middle')}
${sw('Teal', '#3c8484', 'Feather strands')}${sw('Sea green', '#549c84', 'Feather strands')}${sw('Steel blue', '#54849c', 'Feather strands')}${sw('Ivory', palette.ivory, 'Paper', true)}
</ul></div></section>
<section><div class="wrap"><h2>Type</h2><p><b>Krish Consultancy</b> is set in Montserrat Regular (400), tracked out 0.03 em, in gold, as in the logo. The website sets the name in Montserrat too, in SemiBold (600) so it reads clearly beside the K on screens, the same in the header, the menu and the footer; its headings are Plus Jakarta Sans and its reading text Inter. All three are free fonts under the SIL Open Font License.</p></div></section>
<section><div class="wrap"><h2>Small sizes</h2><div class="sizes">
${[[16, '../favicon-32.png'], [32, '../favicon-32.png'], [48, '../apple-touch-icon.png'], [180, '../apple-touch-icon.png']].map(([s, src]) => `<div><img src="${src}" width="${Math.min(s, 96)}" height="${Math.min(s, 96)}" alt=""><span>${s}px</span></div>`).join('')}
</div><p>Favicons and app icons are the logo's K and feather on its own navy square, without the name.</p></div></section>
<section><div class="wrap rules">
<div><h3>Give it room</h3><p>Keep clear space round the logo at least the height of the eye of the feather.</p></div>
<div><h3>Navy grounds</h3><p>The logo is made for navy. Use the clear files on navy or dark photos; on white, use the logo on its navy square.</p></div>
<div><h3>Leave it as designed</h3><p>Don't stretch it, move the feather, recolour it, add shadows or set the name in another font.</p></div>
</div></section>
</main>
<footer><div class="wrap">Krish Consultancy logo, for <a href="../">the Krish Consultancy website</a>. The files are cut from the firm's logo by <code>scripts/make-logo.mjs</code>.</div></footer>
</body></html>
`;
writeFileSync(brand + 'index.html', sheet);

console.log(`Wrote public/logo (${HEIGHTS.length} sizes), src/data/logo.json, the logo font, ${Object.keys(files).length + 1} brand files and the sheet, icons and og.jpg`);
