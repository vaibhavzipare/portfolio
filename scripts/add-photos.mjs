// Import photos into the archive.
//
//   gallery-src/
//     archive.json            [{ "image": "gallery/public-speaking/a.webp", "title": "…", "date": "2025-02-17" | null, "category": "public-speaking" }]
//     gallery/<category>/*.webp|jpg|png
//
//   npm run photos                       (or: node scripts/add-photos.mjs other-folder)
//
// Makes a 1600px WebP + 640px thumbnail in public/images/gallery/ and adds an entry to
// src/data/gallery.json. Photos already in gallery.json are skipped, so captions/alt text
// you edited there are never overwritten.
import sharp from 'sharp';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, basename, extname } from 'node:path';

const src = process.argv[2] || 'gallery-src';
const outDir = 'public/images/gallery';
const jsonPath = 'src/data/gallery.json';
mkdirSync(outDir, { recursive: true });

const entries = JSON.parse(readFileSync(join(src, 'archive.json'), 'utf8'));
const data = JSON.parse(readFileSync(jsonPath, 'utf8'));
const have = new Set(data.photos.map((p) => p.id));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const label = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return [d, MONTHS[m - 1], y].filter(Boolean).join(' ');
};
let added = 0;

for (const e of entries) {
  const id = basename(e.image, extname(e.image)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (have.has(id)) continue;
  const input = sharp(join(src, e.image)).rotate();
  const full = await input.clone().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(join(outDir, `${id}.webp`));
  const thumb = await input.clone().resize({ width: 640, withoutEnlargement: true }).webp({ quality: 78 }).toFile(join(outDir, `${id}-thumb.webp`));
  data.photos.push({
    id,
    category: e.category || '',
    year: e.date ? e.date.slice(0, 4) : 'Undated',
    date: e.date || null,
    dateLabel: label(e.date),
    caption: e.title || '',
    alt: e.alt || '',
    place: e.place || '',
    src: `images/gallery/${id}.webp`,
    thumb: `images/gallery/${id}-thumb.webp`,
    w: thumb.width,
    h: thumb.height
  });
  added++;
  console.log('added', id);
}
writeFileSync(jsonPath, JSON.stringify(data, null, 2) + '\n');
console.log(`Done. ${added} photo(s) added. Edit captions, alt text and places in ${jsonPath}.`);
