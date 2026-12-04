// Outlines the logo's lettering into scripts/logo/type.json, so the logo files
// need no web font. Run once when the lettering changes (needs Python with
// fontTools, brotli and uharfbuzz: pip install fonttools brotli uharfbuzz):
//   PYTHON=/path/to/python node scripts/logo/make-type.mjs
// Fonts: Bodoni Moda (weight 800, optical size 11) and IBM Plex Mono 500, both
// under the SIL Open Font License, from the Fontsource packages in node_modules.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const NM = here('../../node_modules/');
const FONTS = {
  bodoni: `${NM}@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-opsz-normal.woff2`,
  bodoniItalic: `${NM}@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-opsz-italic.woff2`,
  plex: `${NM}@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2`,
};
const py = process.env.PYTHON || 'python3';
const outline = (font, text, cap, track = 0, axes = {}) =>
  JSON.parse(execFileSync(py, [here('./outline.py'), FONTS[font], text, String(cap), String(track),
    ...Object.entries(axes).map(([k, v]) => `${k}=${v}`)]).toString());
// Solve the tracking that sets a line to an exact ink width.
const justify = (font, text, cap, width, axes) => {
  const a = outline(font, text, cap, 0, axes);
  const extra = (width - (a.inkRight - a.inkLeft)) / (text.length - 1);
  return outline(font, text, cap, Math.round((extra / a.em) * 1e5) / 1e5, axes);
};

// Cap height 150 matches the mark's K (Bodoni's K, cap 1500 units, at scale 0.1).
const krish = outline('bodoni', 'KRISH', 150, 0.05, { wght: 800, opsz: 11 });
const K_LEFT = 3.8; // the K's left serif, the left edge of the lockup
const SUB_CAP = 50;
const sub = justify('plex', 'CONSULTANCY', SUB_CAP, krish.inkRight - K_LEFT);
const ring = (text) => outline('plex', text, 22, 0.08).glyphs.map(({ x, adv, d }) => ({ x, adv, d }));

// The share image's headline, as on the home page: OCI help in gold italic.
const HEAD_CAP = 50; // about a 66px Bodoni
const roman = { wght: 540, opsz: 60 }, italic = { wght: 560, opsz: 60 };
const line = (runs) => {
  let x = 0;
  return runs.map(([text, it]) => {
    const o = outline(it ? 'bodoniItalic' : 'bodoni', text, HEAD_CAP, -0.02, it ? italic : roman);
    const run = { x: Math.round(x * 100) / 100, d: o.d, ...(it ? { gold: true } : {}) };
    x += o.width;
    return run;
  });
};
const og = { lead: 68, lines: [line([['Flights, visas and']]), line([['OCI help', true], [' in Nairobi']]), line([['and Anand']])] };

writeFileSync(here('./type.json'), JSON.stringify({
  rish: { d: krish.glyphs.slice(1).map((g) => g.d).join(''), right: krish.inkRight },
  consultancy: { d: sub.d, x: Math.round((K_LEFT - sub.inkLeft) * 100) / 100, cap: SUB_CAP },
  sealTop: ring('KRISH CONSULTANCY'),
  sealBottom: ring('NAIROBI · ANAND'),
  ringCap: 22,
  og,
}) + '\n');
console.log('wrote scripts/logo/type.json');
