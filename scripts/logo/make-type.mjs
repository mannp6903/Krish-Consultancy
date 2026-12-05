// Outlines the logo's lettering into scripts/logo/type.json, so the logo files
// need no web font. Run once when the lettering changes (needs Python with
// fontTools, brotli and uharfbuzz: pip install fonttools brotli uharfbuzz):
//   PYTHON=/path/to/python node scripts/logo/make-type.mjs
// Font: Plus Jakarta Sans, the site's headline face (SIL Open Font License),
// from the Fontsource package in node_modules.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const JAKARTA = here('../../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2');
const py = process.env.PYTHON || 'python3';
const outline = (text, cap, track, wght) =>
  JSON.parse(execFileSync(py, [here('./outline.py'), JAKARTA, text, String(cap), String(track), `wght=${wght}`]).toString());
const r = (n) => Math.round(n * 100) / 100;

// The name, cap height 100: the feather is drawn round it in the same units
// (scripts/make-logo.mjs). Plus Jakarta Sans ExtraBold, tracked in 0.02 em.
const name = outline('Krish Consultancy', 100, -0.02, 800);
const boxes = name.glyphs.filter((g) => g.box);
const K = name.glyphs[0];
// NAIROBI · WORLDWIDE under the name: Bold capitals at 0.3 of its cap height, spaced wide.
const SUB_CAP = 30;
const sub = outline('NAIROBI · WORLDWIDE', SUB_CAP, 0.3, 700);

// Round the seal: Plus Jakarta Sans 700 capitals. The bottom line is longer than
// the top, so it is spaced a little tighter to stay clear of the side diamonds.
const ring = (text, track) => outline(text, 22, track, 700).glyphs.map(({ x, adv, d }) => ({ x, adv, d }));

// The share image's headline, as on the home page: OCI help in gold, the comma
// pulled in 0.08 em as the site's punctuation font does (scripts/make-punct.py).
const HEAD_CAP = 42;
const EM = HEAD_CAP / 0.745;
const line = (runs) => {
  let x = 0;
  return runs.map(([text, opts = {}]) => {
    x += (opts.dx ?? 0) * EM;
    const o = outline(text, HEAD_CAP, -0.026, 800);
    const run = { x: r(x), d: o.d, ...(opts.gold ? { gold: true } : {}) };
    x += o.width - 0.026 * EM; // the tracking after the run's last letter, as CSS sets it
    return run;
  });
};
const og = {
  lead: r(EM * 1.06),
  lines: [line([['Flights'], [',', { dx: -0.08 }], [' visas and']]), line([['OCI help', { gold: true }], [' from Nairobi']]), line([['to the world']])],
};

writeFileSync(here('./type.json'), JSON.stringify({
  name: {
    d: name.d, cap: 100, inkLeft: name.inkLeft, inkRight: name.inkRight, em: name.em,
    top: Math.min(...boxes.map((g) => g.box[1])), bottom: Math.max(...boxes.map((g) => g.box[3])),
    K: { d: K.d, box: K.box },
  },
  sub: { d: sub.d, cap: SUB_CAP, inkLeft: sub.inkLeft, inkRight: sub.inkRight, em: sub.em },
  sealTop: ring('KRISH CONSULTANCY', 0.14),
  sealBottom: ring('NAIROBI · WORLDWIDE', 0.1),
  ringCap: 22,
  og,
}) + '\n');
console.log('wrote scripts/logo/type.json');
