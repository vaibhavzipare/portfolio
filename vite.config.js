import { defineConfig } from 'vite';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { prerender, loadContext } from './scripts/prerender.mjs';

// Set SITE_URL (e.g. https://your-domain.com) at build time to get canonical,
// absolute Open Graph URLs, sitemap.xml and the Sitemap line in robots.txt.
const siteUrl = process.env.SITE_URL || '';

const portfolio = () => ({
  name: 'portfolio-prerender',
  async transformIndexHtml(html) {
    return prerender(html, { siteUrl });
  },
  // editing a JSON data file or renderer reloads the page in dev
  handleHotUpdate({ file, server }) {
    if (/src[\\/](data|js[\\/]render\.js)/.test(file)) {
      server.ws.send({ type: 'full-reload' });
      return [];
    }
  },
  closeBundle() {
    const out = resolve('dist');
    mkdirSync(out, { recursive: true });
    const base = siteUrl.replace(/\/?$/, '/');
    writeFileSync(resolve(out, 'robots.txt'), `User-agent: *\nAllow: /\n${siteUrl ? `\nSitemap: ${base}sitemap.xml\n` : ''}`);
    if (siteUrl) {
      const today = new Date().toISOString().slice(0, 10);
      writeFileSync(
        resolve(out, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${base}</loc><lastmod>${today}</lastmod></url>\n  <url><loc>${base}?mode=recruiter</loc><lastmod>${today}</lastmod></url>\n</urlset>\n`
      );
    }
  }
});

export default defineConfig({
  base: './',
  plugins: [portfolio()],
  build: { target: 'es2020', sourcemap: false }
});
