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

// Sizes follow the approved lockup, for an icon 207.8 units tall (the feather's
// own height): the name at 0.42 of the icon's height (cap height 0.745 em) and
// NAIROBI · ANAND at 0.15, tracked out to 0.3 em.
const ICON_H = 207.8;
const NAME_CAP = r(0.42 * ICON_H * 0.745);
const SUB_CAP = r(0.15 * ICON_H * 0.745);
const name = outline('Krish Consultancy', NAME_CAP, -0.02, 800);
const sub = outline('NAIROBI · ANAND', SUB_CAP, 0.3, 700);
const join = (gs) => gs.map((g) => g.d).join('');

// Round the seal: Plus Jakarta Sans 700 capitals.
const ring = (text) => outline(text, 22, 0.14, 700).glyphs.map(({ x, adv, d }) => ({ x, adv, d }));

// The share image's headline, as on the home page: OCI help in gold, the comma
// pulled in 0.08 em as the site's punctuation font does (scripts/make-punct.py).
const HEAD_CAP = 44;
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
  lines: [line([['Flights'], [',', { dx: -0.08 }], [' visas and']]), line([['OCI help', { gold: true }], [' in Nairobi']]), line([['and Anand']])],
};

writeFileSync(here('./type.json'), JSON.stringify({
  name: { krish: join(name.glyphs.slice(0, 5)), consultancy: join(name.glyphs.slice(6)), cap: NAME_CAP, inkLeft: name.inkLeft, inkRight: name.inkRight, em: name.em },
  sub: { d: sub.d, cap: SUB_CAP, inkLeft: sub.inkLeft, inkRight: sub.inkRight, em: sub.em },
  sealTop: ring('KRISH CONSULTANCY'),
  sealBottom: ring('NAIROBI · ANAND'),
  ringCap: 22,
  og,
}) + '\n');
console.log('wrote scripts/logo/type.json');
