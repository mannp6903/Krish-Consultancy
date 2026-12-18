// Security check of the built site (dist/), run before every deploy
// (.github/workflows/deploy-pages.yml) and with `npm run check:security`.
// Added in the security audit of 18 December 2026 (docs/security-audit-dec-2026.md),
// to the same standard as mannpatel.me, whose test suite enforces its policy on every page.
//
// Every page:
// - has one Content Security Policy, first in <head> right after <meta charset>,
//   so it governs everything after it;
// - its policy keeps the safe defaults: nothing loads from other sites, no plugins,
//   <base> and form targets locked, no 'unsafe-inline' or 'unsafe-eval' for scripts;
// - every inline script that runs is listed in that policy by its exact SHA-256
//   fingerprint (otherwise browsers refuse it and part of the page stops working);
// - has no inline event handlers (onclick=…) and no javascript: links, which the
//   policy would block;
// - loads scripts and stylesheets only from this site;
// - refuses to be framed by another site (the head script), when it runs scripts at all;
// - asks for the strict referrer policy.
// The whole build:
// - holds no source maps, source code, notes, settings or dotfiles (only
//   /.well-known/security.txt);
// - has a security.txt that has not expired and will not within 30 days;
// - has the headers file for hosts that read one (Cloudflare Pages, Netlify).
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const problems = [];
const fail = (where, what) => problems.push(`${where}: ${what}`);

const all = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : all.push(p); });
walk(dist);
const rel = (p) => relative(dist, p).split(sep).join('/');
const pages = all.filter((p) => p.endsWith('.html'));

const decode = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const parsePolicy = (text) => {
  const map = new Map();
  for (const part of text.split(';')) {
    const [name, ...sources] = part.trim().split(/\s+/);
    if (name && !map.has(name.toLowerCase())) map.set(name.toLowerCase(), sources);
  }
  return map;
};
const effective = (policy, ...names) => {
  for (const n of [...names, 'default-src']) if (policy.has(n)) return policy.get(n);
  return null;
};
const sha = (code) => `'sha256-${createHash('sha256').update(code, 'utf8').digest('base64')}'`;
const RUNS = /^(|module|text\/javascript|application\/javascript|speculationrules)$/i;
const offSite = (ref) => /^(https?:)?\/\//i.test(ref) || /^data:/i.test(ref);

let inlineScripts = 0;
for (const file of pages) {
  const where = rel(file);
  const html = readFileSync(file, 'utf8');
  const headEnd = html.indexOf('</head>');
  const head = html.slice(0, headEnd < 0 ? html.length : headEnd);

  // One policy, right after <meta charset>.
  const metas = [...html.matchAll(/<meta http-equiv="content-security-policy" content="([^"]*)"\s*\/?>/gi)];
  if (metas.length !== 1) { fail(where, `${metas.length} Content Security Policy tags (needs exactly 1)`); continue; }
  const charset = head.match(/<meta charset="utf-8"\s*\/?>/i);
  if (!charset || metas[0].index !== charset.index + charset[0].length) fail(where, 'the Content Security Policy is not right after <meta charset="utf-8">, so it does not cover the whole page');

  const policy = parsePolicy(decode(metas[0][1]));
  const scriptSrc = effective(policy, 'script-src-elem', 'script-src') ?? [];
  const def = policy.get('default-src') ?? [];
  if (!def.length || !def.every((s) => s === "'self'" || s === "'none'")) fail(where, `default-src must be 'self' or 'none' (is "${def.join(' ')}")`);
  if (!(effective(policy, 'object-src') ?? []).includes("'none'")) fail(where, "object-src must be 'none'");
  for (const d of ['base-uri', 'form-action']) {
    const v = policy.get(d) ?? [];
    if (!v.length || !v.every((s) => s === "'self'" || s === "'none'")) fail(where, `${d} must be 'self' or 'none'`);
  }
  for (const bad of ["'unsafe-inline'", "'unsafe-eval'", "'unsafe-hashes'", '*', 'data:', 'http:', 'https:', 'blob:'])
    if (scriptSrc.includes(bad)) fail(where, `scripts allow ${bad}`);
  for (const src of scriptSrc) if (/^(https?:\/\/|\*\.)/i.test(src)) fail(where, `scripts may load from another site: ${src}`);
  for (const [name, sources] of policy) if (sources.some((s) => s === '*' || /^https?:\/\/\*/.test(s))) fail(where, `${name} allows any site`);

  // Every inline script that runs is fingerprinted in the policy.
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  let firstRunning = null;
  for (const [, attrs, body] of scripts) {
    const src = attrs.match(/\bsrc="([^"]*)"/i)?.[1];
    const type = attrs.match(/\btype="([^"]*)"/i)?.[1] ?? '';
    if (!RUNS.test(type)) continue;
    firstRunning ??= { src, body };
    if (src !== undefined) {
      if (offSite(src)) fail(where, `script from another site: ${src}`);
      continue;
    }
    inlineScripts++;
    if (!scriptSrc.includes(sha(body))) fail(where, `an inline script is not in the policy (${sha(body)}): ${body.slice(0, 60)}…`);
  }

  // Inline <style> elements need 'unsafe-inline' or their fingerprint.
  const styleElem = effective(policy, 'style-src-elem', 'style-src') ?? [];
  for (const [, body] of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi))
    if (!styleElem.includes("'unsafe-inline'") && !styleElem.includes(sha(body))) fail(where, `an inline <style> is not in the policy (${sha(body)})`);

  // No inline handlers or javascript: addresses (outside scripts and JSON-LD).
  const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  for (const [m] of markup.matchAll(/<[a-z][^>]*\son[a-z]+\s*=/gi)) fail(where, `inline event handler: ${m.slice(0, 80)}`);
  for (const [m] of markup.matchAll(/\b(?:href|src|action|formaction)\s*=\s*"\s*javascript:/gi)) fail(where, `javascript: address: ${m}`);

  // Stylesheets, preloads and module preloads come from this site.
  for (const [tag] of markup.matchAll(/<link\b[^>]*>/gi)) {
    const relAttr = tag.match(/\brel="([^"]*)"/i)?.[1] ?? '';
    const href = tag.match(/\bhref="([^"]*)"/i)?.[1] ?? '';
    if (/\b(stylesheet|preload|modulepreload)\b/i.test(relAttr) && offSite(href)) fail(where, `${relAttr} from another site: ${href}`);
  }

  // No framing: the first script on the page is the head script with the guard.
  if (firstRunning && !(firstRunning.src === undefined && firstRunning.body.includes('if(top!==self)')))
    fail(where, 'the first script on the page is not the head script that refuses framing (src/lib/inline-scripts.ts)');
  if (!firstRunning && !(scriptSrc.length === 1 && scriptSrc[0] === "'none'")) fail(where, "a page without scripts should forbid them (default-src 'none')");

  if (!/<meta name="referrer" content="strict-origin-when-cross-origin"\s*\/?>/i.test(head)) fail(where, 'no strict referrer policy');
}

// Nothing in the build that should not be public.
for (const file of all) {
  const where = rel(file);
  if (where === '.well-known/security.txt') continue;
  if (where.split('/').some((part) => part.startsWith('.'))) fail(where, 'dotfile or dot folder in the published site');
  if (/\.(map|ts|tsx|mjs|cjs|jsx|astro|md|mdx|py|sh|env|log|bak|orig|lock|yml|yaml)$/i.test(where) || /(^|\/)(package(-lock)?\.json|tsconfig\.json|astro\.config\.\w+)$/i.test(where))
    fail(where, 'source code, notes or settings in the published site');
  if (/\.(js|css)$/i.test(where) && /sourceMappingURL=/.test(readFileSync(file, 'utf8'))) fail(where, 'points to a source map');
}

// security.txt (RFC 9116) in date.
const securityTxt = join(dist, '.well-known/security.txt');
if (!existsSync(securityTxt)) fail('.well-known/security.txt', 'missing');
else {
  const txt = readFileSync(securityTxt, 'utf8');
  const expires = Date.parse(txt.match(/^Expires:\s*(\S+)/m)?.[1] ?? '');
  if (!/^Contact:\s*\S+/m.test(txt)) fail('.well-known/security.txt', 'no Contact line');
  if (!(expires > Date.now() + 30 * 24 * 3600 * 1000)) fail('.well-known/security.txt', 'expires within 30 days (or has no Expires line)');
}

// The headers file, for hosts that read one.
const headersFile = join(dist, '_headers');
if (!existsSync(headersFile)) fail('_headers', 'missing');
else {
  const h = readFileSync(headersFile, 'utf8');
  for (const need of ["frame-ancestors 'none'", 'X-Frame-Options: DENY', 'X-Content-Type-Options: nosniff', 'Strict-Transport-Security: max-age=', 'Referrer-Policy:', 'Permissions-Policy:', 'Cross-Origin-Opener-Policy: same-origin'])
    if (!h.includes(need)) fail('_headers', `no "${need}"`);
}

for (const p of problems) console.log(`Problem: ${p}`);
console.log(`${pages.length} pages and ${all.length} files checked, ${inlineScripts} inline scripts matched to the policy, ${problems.length} problems.`);
process.exit(problems.length ? 1 : 0);
