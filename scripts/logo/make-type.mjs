// Outlines the logo's lettering into scripts/logo/type.json, so the logo files
// need no web font. Run once when the lettering changes (needs Python with
// fontTools, brotli and uharfbuzz: pip install fonttools brotli uharfbuzz):
//   PYTHON=/path/to/python node scripts/logo/make-type.mjs og
// "og" outlines only the share image's headline, the client's slogan, in
// Archivo (the site's font, SIL Open Font License, from the Fontsource package
// in node_modules) and keeps the rest of type.json as it is. Without "og" it
// also outlines the old name and seal lettering in Plus Jakarta Sans, which
// needs @fontsource-variable/plus-jakarta-sans installed again (no file the
// site uses today is drawn from them).
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const JAKARTA = here('../../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2');
const ARCHIVO = here('../../node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2');
const ARCHIVO_ITALIC = here('../../node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-italic.woff2');
const py = process.env.PYTHON || 'python3';
const outlineIn = (font, text, cap, track, ...axes) =>
  JSON.parse(execFileSync(py, [here('./outline.py'), font, text, String(cap), String(track), ...axes]).toString());
const outline = (text, cap, track, wght) => outlineIn(JAKARTA, text, cap, track, `wght=${wght}`);
const r = (n) => Math.round(n * 100) / 100;

// The share image's headline: the client's slogan in three lines, as on the
// home page. "Your Dreams Are" in Archivo 720 at full width, tracked -0.02 em;
// "Cleared For" and "Takeoff" in Archivo Italic 720, tracked -0.01 em, in gold.
// The plane and its contrail (drawn by make-logo.mjs) start 0.1 em back over
// the "r" of "For", at flight.x on the second line, as the CSS sets them.
const SLOGAN_CAP = 48;
const slogan = (font, text, track) => outlineIn(font, text, SLOGAN_CAP, track, 'wght=720', 'wdth=100');
const white = slogan(ARCHIVO, 'Your Dreams Are', -0.02);
const cleared = slogan(ARCHIVO_ITALIC, 'Cleared For', -0.01);
const takeoff = slogan(ARCHIVO_ITALIC, 'Takeoff', -0.01);
const og = {
  cap: SLOGAN_CAP,
  em: r(white.em),
  lead: r(white.em * 1.02),
  lines: [[{ x: 0, d: white.d }], [{ x: 0, d: cleared.d, gold: true }], [{ x: 0, d: takeoff.d, gold: true }]],
  flight: { x: r(cleared.width - 0.1 * cleared.em), line: 1 },
};

if (process.argv[2] === 'og') {
  const file = here('./type.json');
  writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), og }) + '\n');
  console.log('wrote the share headline into scripts/logo/type.json');
  process.exit(0);
}

// The name, cap height 100, as it sits under (or beside) the mark: Plus Jakarta
// Sans Regular (400), tracked out 0.045 em, light and open as in the client's
// reference logo. The website sets it in live type.
const name = outline('Krish Consultancy', 100, 0.045, 400);
const boxes = name.glyphs.filter((g) => g.box);

// Round the seal: Plus Jakarta Sans 700 capitals. The bottom line is longer than
// the top, so it is spaced a little tighter to stay clear of the side diamonds.
const ring = (text, track) => outline(text, 22, track, 700).glyphs.map(({ x, adv, d }) => ({ x, adv, d }));

writeFileSync(here('./type.json'), JSON.stringify({
  name: {
    d: name.d, cap: 100, inkLeft: name.inkLeft, inkRight: name.inkRight, em: name.em,
    top: Math.min(...boxes.map((g) => g.box[1])), bottom: Math.max(...boxes.map((g) => g.box[3])),
  },
  sealTop: ring('KRISH CONSULTANCY', 0.14),
  sealBottom: ring('NAIROBI · WORLDWIDE', 0.1),
  ringCap: 22,
  og,
}) + '\n');
console.log('wrote scripts/logo/type.json');
