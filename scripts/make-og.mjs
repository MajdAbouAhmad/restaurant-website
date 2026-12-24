// Generates the 1200×630 social preview from the hero poster.
// Run with `node scripts/make-og.mjs` after changing brand copy or the poster.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const poster = path.join(root, 'src/assets/media/hero-poster.jpg');
const output = path.join(root, 'public/og-image.jpg');

const photo = await sharp(poster)
  .resize(1200, 630, { fit: 'cover', position: 'centre' })
  .toFormat('jpeg', { quality: 88 })
  .toBuffer();

const scrim = Buffer.from(`
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050d08" stop-opacity=".55"/>
      <stop offset="45%" stop-color="#050d08" stop-opacity=".18"/>
      <stop offset="100%" stop-color="#050d08" stop-opacity=".92"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#fade)"/>
  <text x="72" y="104" fill="#d6f06f" font-family="Verdana, Helvetica, Arial, sans-serif"
        font-size="19" font-weight="bold" letter-spacing="6">SEASONAL KITCHEN · PORTLAND</text>
  <text x="66" y="470" fill="#f0ecdf" font-family="Georgia, 'Times New Roman', serif"
        font-size="132" letter-spacing="-4">Just one</text>
  <text x="66" y="572" fill="#d6f06f" font-family="Georgia, 'Times New Roman', serif"
        font-size="132" font-style="italic" letter-spacing="-3">more bite.</text>
  <text x="74" y="612" fill="#f0ecdf" fill-opacity=".82" font-family="Verdana, Helvetica, Arial, sans-serif"
        font-size="22">Familiar food, made surprising · one-more-bite</text>
</svg>`);

await sharp(photo)
  .composite([{ input: scrim, top: 0, left: 0 }])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile(output);

const bytes = (await readFile(output)).length;
console.log(`Wrote ${path.relative(root, output)} (${(bytes / 1024).toFixed(1)} KB)`);
