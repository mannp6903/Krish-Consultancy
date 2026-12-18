// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// A Content Security Policy sent in a <meta> tag governs only what comes after
// it in the page, and Astro writes the tag at the end of <head>: the scripts
// above it (the theme script, the speculation rules, or any script added to
// <head> later) would run unchecked. After the build, the tag is moved up to
// sit right after <meta charset>, so the policy covers the whole page, as a
// header does on hosts that can send one (security audit, 18 December 2026).
// scripts/check-security.mjs fails the deploy if it is ever anywhere else.
const cspFirst = {
  name: 'csp-first',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const walk = (d) => readdirSync(d).forEach((f) => {
        const p = join(d, f);
        if (statSync(p).isDirectory()) return walk(p);
        if (!p.endsWith('.html')) return;
        const html = readFileSync(p, 'utf8');
        const meta = html.match(/<meta http-equiv="content-security-policy"[^>]*>/)?.[0];
        if (!meta) return;
        const moved = html.replace(meta, '').replace(/<meta charset="utf-8">/, (m) => m + meta);
        if (!moved.includes(meta)) throw new Error(`csp-first: no <meta charset="utf-8"> in ${p}`);
        writeFileSync(p, moved);
      });
      walk(fileURLToPath(dir));
    },
  },
};

// SITE_URL: the live domain (used for canonical links, sitemap and social cards).
// BASE_PATH: only needed when the site lives in a sub-folder, e.g. GitHub Pages.
export default defineConfig({
  site: process.env.SITE_URL || 'https://krishconsultancy.org',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  integrations: [sitemap(), cspFirst],
  // No page shows code, so no syntax colouring (its inline styles would
  // need the policy below to be loosened).
  markdown: { syntaxHighlight: false },
  security: {
    // A Content Security Policy in every page's <head>: the page may load
    // scripts, styles, fonts and pictures only from this site, and run only
    // the scripts and styles Astro built for it (each inline one by its
    // hash). An injected script, a hijacked third-party file or a form
    // posting elsewhere is refused by the browser. The site uses no outside
    // scripts, fonts or embeds; WhatsApp, Instagram and the official sites
    // are plain links, which a policy does not restrict.
    // Style attributes (style="--i: 2", the blurred placeholders behind the
    // photos) are allowed; they cannot run code. frame-ancestors, the one
    // rule a <meta> cannot carry, is in public/_headers for hosts that read
    // it; on GitHub Pages, which does not, the head script refuses framing
    // (src/lib/inline-scripts.ts). The tag is moved to the top of <head>
    // after the build (cspFirst above), and scripts/check-security.mjs
    // checks the policy on every built page before each deploy.
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self' data:",
        "connect-src 'self'",
        "media-src 'self'",
        "manifest-src 'self'",
        "object-src 'none'",
        "frame-src 'none'",
        "worker-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "require-trusted-types-for 'script'",
        'upgrade-insecure-requests',
      ],
      scriptDirective: { resources: ["'self'"] },
      styleDirective: { resources: [{ resource: "'self'", kind: 'element' }, { resource: "'unsafe-inline'", kind: 'attribute' }] },
    },
  },
});
