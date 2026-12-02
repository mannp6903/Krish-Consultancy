// Checks every internal link and asset in the built site (dist/) points at a real file.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const files = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); });
walk(dist);

let broken = 0;
for (const file of files) {
  const html = readFileSync(file, 'utf8');
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"#?]+)/g)) {
    if (!ref.startsWith(base) || ref.startsWith('//')) continue;
    const rel = ref.slice(base.length);
    const target = join(dist, rel);
    const ok = existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')));
    if (!ok) { broken++; console.log(`Broken: ${ref}  (in ${file.replace(dist, '')})`); }
  }
}
console.log(`${files.length} pages checked, ${broken} broken internal links.`);
process.exit(broken ? 1 : 0);
