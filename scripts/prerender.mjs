// Build-time prerender: fills index.html with the rendered chapters so the
// site is readable before (or without) JavaScript, and writes SEO metadata
// from the same verified JSON the page uses.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readJSON = (f) => JSON.parse(readFileSync(join(root, 'src/data', f), 'utf8'));

export function loadContext() {
  const ctx = {
    profile: readJSON('profile.json'),
    education: readJSON('education.json'),
    experience: readJSON('experience.json'),
    projects: readJSON('projects.json'),
    achievements: readJSON('achievements.json'),
    timeline: readJSON('timeline.json'),
    journal: readJSON('journal.json'),
    chapters: readJSON('chapters.json'),
    audio: readJSON('audio.json'),
    gallery: readJSON('gallery.json')
  };
  const resume = ctx.profile.resume?.file;
  ctx.assets = { resume: !!resume && existsSync(join(root, 'public', resume)) };
  return ctx;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function seoTags(ctx, siteUrl) {
  const { profile } = ctx;
  const abs = (p) => (siteUrl ? new URL(p, siteUrl.replace(/\/?$/, '/')).href : p);
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    description: profile.metaDescription,
    address: { '@type': 'PostalAddress', addressLocality: 'Solapur', addressRegion: 'Maharashtra', addressCountry: 'IN' },
    alumniOf: ctx.education.map((e) => ({ '@type': 'EducationalOrganization', name: e.institution })),
    worksFor: { '@type': 'Organization', name: 'Vision Studio' },
    jobTitle: 'Founder, Vision Studio',
    sameAs: [profile.links.linkedin, profile.contact.github].filter(Boolean)
  };
  if (siteUrl) person.url = abs('');
  const t = profile.siteTitle;
  return [
    `<meta name="description" content="${esc(profile.metaDescription)}">`,
    `<meta name="author" content="${esc(profile.name)}">`,
    siteUrl ? `<link rel="canonical" href="${abs('')}">` : '',
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${esc(t)}">`,
    `<meta property="og:description" content="${esc(profile.tagline)}">`,
    siteUrl ? `<meta property="og:url" content="${abs('')}">` : '',
    `<meta property="og:image" content="${abs('images/og-image.jpg')}">`,
    `<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="Vaibhav Zipare, a work in progress">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(t)}">`,
    `<meta name="twitter:description" content="${esc(profile.tagline)}">`,
    `<meta name="twitter:image" content="${abs('images/og-image.jpg')}">`,
    `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`
  ]
    .filter(Boolean)
    .join('\n    ');
}

export async function prerender(html, { siteUrl = process.env.SITE_URL || '' } = {}) {
  const r = await import(pathToFileURL(join(root, 'src/js/render.js')).href + '?t=' + Date.now());
  const ctx = loadContext();
  return html
    .replace('<!--SEO-->', seoTags(ctx, siteUrl))
    .replace('<!--HEADER-->', r.renderHeader(ctx))
    .replace('<!--DOCUMENTARY-->', r.renderDocumentary(ctx))
    .replace('<!--RECRUITER-->', r.renderRecruiter(ctx));
}
