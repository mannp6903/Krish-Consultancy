// Adds a photo to the site, or replaces one, from a picture on disk.
//
//   node scripts/photos/make-photo.mjs <name> <file> <source-url> "<alt text>" [focus] [zoom]
//
// It crops the picture to 16:9 (1464 × 823), writes public/images/<name>-480,
// -800, -1200 and -1464.webp, makes the small blurred stand-in shown while the
// photo loads, and adds or updates the <name> entry in src/data/photos.ts.
// `focus` says which part to keep when the crop cuts the top and bottom:
// 0 keeps the top, 1 the bottom, 0.5 (the default) the middle; for a picture
// wider than 16:9 it does the same from left to right. Give two numbers,
// "x,y", with a `zoom` above 1 (1.2 keeps 1/1.2 of the width) to move the
// subject: "1,0.6" with zoom 1.2 keeps the right of the picture.
//
// For a photo from Unsplash, download it with
//   curl -o photo.jpg "https://images.unsplash.com/photo-<id>?w=2200&fm=jpg&q=88&fit=max"
// and pass https://images.unsplash.com/photo-<id> as the source. For a photo of
// the client's own (the office, the team), pass any note as the source, such
// as "Krish Consultancy". Then use <name> wherever a photo is named.
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const [name, file, source, alt, focusArg = '0.5', zoomArg = '1'] = process.argv.slice(2);
if (!name || !file || !source || !alt || !/^[a-z0-9-]+$/.test(name)) {
  console.error('Usage: node scripts/photos/make-photo.mjs <name> <file> <source-url> "<alt text>" [focus 0-1 or x,y] [zoom]');
  process.exit(1);
}
const clamp = (n) => Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0.5));
const parts = focusArg.split(',').map(Number);
const [fx, fy] = parts.length === 2 ? parts.map(clamp) : [clamp(parts[0]), clamp(parts[0])];
const zoom = Math.max(1, Number(zoomArg) || 1);
const root = (p) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
const W = 1464, H = 823, widths = [480, 800, 1200, 1464];

// Crop to 16:9 around the focus, from the full-size picture.
const img = sharp(file).rotate();
const meta = await img.metadata();
// a phone photo stored sideways (EXIF orientation 5 to 8) is turned upright first
const [w, h] = (meta.orientation ?? 1) >= 5 ? [meta.height, meta.width] : [meta.width, meta.height];
const cw = Math.round(Math.min(w, (h * W) / H) / zoom);
const ch = Math.round((cw * H) / W);
const box = { left: Math.round((w - cw) * fx), top: Math.round((h - ch) * fy), width: cw, height: ch };
if (box.width < W) console.warn(`Warning: the crop is ${box.width}px wide, so the largest size is enlarged.`);
const cropped = await img.extract(box).toBuffer();

for (const cw of widths) {
  await sharp(cropped)
    .resize(cw, Math.round((cw * H) / W))
    .webp({ quality: 74, effort: 6, smartSubsample: true })
    .toFile(root(`public/images/${name}-${cw}.webp`));
}
const lqip = await sharp(cropped).resize(24, 13).webp({ quality: 50 }).toBuffer();

// Add or update the entry in photos.ts, keeping the rest of the file as it is.
const path = root('src/data/photos.ts');
const text = readFileSync(path, 'utf8');
const open = 'export const photos = ';
const close = '} satisfies Record<string, Photo>;';
const start = text.indexOf(open) + open.length;
const end = text.indexOf(close) + 1;
const photos = JSON.parse(text.slice(start, end));
photos[name] = { alt, width: W, height: H, widths, lqip: `data:image/webp;base64,${lqip.toString('base64')}`, source };
writeFileSync(path, text.slice(0, start) + JSON.stringify(photos, null, 2) + text.slice(end));
console.log(`${name}: ${box.width}×${box.height} crop from ${w}×${h}, written`);
