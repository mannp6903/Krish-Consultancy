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
});
