// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE_URL: the live domain (used for canonical links, sitemap and social cards).
// BASE_PATH: only needed when the site lives in a sub-folder, e.g. GitHub Pages.
export default defineConfig({
  site: process.env.SITE_URL || 'https://krishconsultancy.com',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  integrations: [sitemap()],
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
    // it (GitHub Pages does not).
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
