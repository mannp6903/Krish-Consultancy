// Checks every internal link and asset in the built site (dist/) points at a real file,
// including each entry of an image srcset.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const files = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); });
walk(dist);

const refsIn = (html) => {
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const [, set] of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const entry of set.split(',')) refs.push(entry.trim().split(/\s+/)[0]);
  }
  return refs.map((r) => r.replace(/&amp;/g, '&').split(/[#?]/)[0]).filter(Boolean);
};

let broken = 0;
let count = 0;
for (const file of files) {
  const html = readFileSync(file, 'utf8');
  for (const ref of refsIn(html)) {
    if (!ref.startsWith(base) || ref.startsWith('//')) continue;
    count++;
    const target = join(dist, ref.slice(base.length));
    const ok = existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')));
    if (!ok) { broken++; console.log(`Broken: ${ref}  (in ${file.replace(dist, '')})`); }
  }
}
console.log(`${files.length} pages checked, ${count} internal links and assets (srcset entries included), ${broken} broken.`);
process.exit(broken ? 1 : 0);
