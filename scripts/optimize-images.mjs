// Usage: npm run images -- path/to/photo.jpg public/images/events/stage 1200
// Converts one photo to a web-ready WebP (and a 2x-smaller companion) next to the output name.
import sharp from 'sharp';
const [, , input, out, width = '1200'] = process.argv;
if (!input || !out) {
  console.log('Usage: npm run images -- <input> <output-without-extension> [width]');
  process.exit(1);
}
const w = Number(width);
await sharp(input).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 82 }).toFile(`${out}.webp`);
await sharp(input).rotate().resize({ width: Math.round(w / 2), withoutEnlargement: true }).webp({ quality: 82 }).toFile(`${out}-small.webp`);
console.log(`Wrote ${out}.webp and ${out}-small.webp`);
