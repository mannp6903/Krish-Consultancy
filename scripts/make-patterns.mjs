// Generates the guilloché (security-print) tiles in src/assets/patterns/.
// Run once with `node scripts/make-patterns.mjs`; the SVGs are committed.
// Each tile repeats seamlessly: every wave has a whole number of periods across
// the tile, and lines that cross the top or bottom edge are drawn again one tile
// height away.
import { writeFileSync } from 'node:fs';

const f = (n) => Math.round(n);

function waveTile({ w, h, lines, families, file }) {
  let paths = '';
  for (const fam of families) {
    for (let i = 0; i < lines; i++) {
      const y0 = (i / lines) * h;
      const reach = fam.amp * (1 + fam.mod) + 1;
      const shifts = [0];
      if (y0 - reach < 0) shifts.push(h);
      if (y0 + reach > h) shifts.push(-h);
      for (const shift of shifts) {
        let d = '';
        for (let x = 0; x <= w; x += 8) {
          const t = (x / w) * Math.PI * 2;
          const env = 1 + fam.mod * Math.sin(t * fam.k2 + i * 0.35);
          const y = y0 + shift + fam.amp * env * Math.sin(t * fam.k + i * fam.step + fam.phase);
          d += (x === 0 ? 'M' : 'L') + f(x) + ' ' + f(y);
        }
        if (d) paths += `<path d="${d}" stroke="${fam.color}" />`;
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke-width="${families[0].width}">${paths}</svg>`;
  writeFileSync(new URL(`../src/assets/patterns/${file}`, import.meta.url), svg);
  console.log(file, (svg.length / 1024).toFixed(1) + ' KB');
}

// The page paper: two faint families of interlaced waves, teal and rose.
waveTile({
  file: 'paper.svg', w: 480, h: 180, lines: 9,
  families: [
    { k: 2, k2: 1, amp: 16, mod: 0.35, step: 0.5, phase: 0, color: 'rgba(11,122,119,0.075)', width: 0.7 },
    { k: 3, k2: 2, amp: 11, mod: 0.4, step: -0.45, phase: 1.3, color: 'rgba(200,35,79,0.05)', width: 0.7 },
  ],
});

// Visa stickers and the quote form: a finer, denser weave.
waveTile({
  file: 'sticker.svg', w: 240, h: 96, lines: 12,
  families: [
    { k: 2, k2: 1, amp: 7, mod: 0.5, step: 0.55, phase: 0, color: 'rgba(11,122,119,0.11)', width: 0.55 },
    { k: 3, k2: 1, amp: 5, mod: 0.45, step: -0.6, phase: 2, color: 'rgba(196,150,60,0.13)', width: 0.55 },
  ],
});

// Dark mode: the same weaves, lighter teal, rose and gold, for the night paper.
waveTile({
  file: 'paper-dark.svg', w: 480, h: 180, lines: 9,
  families: [
    { k: 2, k2: 1, amp: 16, mod: 0.35, step: 0.5, phase: 0, color: 'rgba(76,189,179,0.06)', width: 0.7 },
    { k: 3, k2: 2, amp: 11, mod: 0.4, step: -0.45, phase: 1.3, color: 'rgba(255,111,142,0.035)', width: 0.7 },
  ],
});
waveTile({
  file: 'sticker-dark.svg', w: 240, h: 96, lines: 12,
  families: [
    { k: 2, k2: 1, amp: 7, mod: 0.5, step: 0.55, phase: 0, color: 'rgba(76,189,179,0.09)', width: 0.55 },
    { k: 3, k2: 1, amp: 5, mod: 0.45, step: -0.6, phase: 2, color: 'rgba(226,182,92,0.085)', width: 0.55 },
  ],
});

// The cover and footer: gold lines on navy leather, very faint.
waveTile({
  file: 'cover.svg', w: 600, h: 240, lines: 10,
  families: [
    { k: 2, k2: 1, amp: 22, mod: 0.4, step: 0.42, phase: 0.6, color: 'rgba(226,182,92,0.06)', width: 0.8 },
  ],
});
