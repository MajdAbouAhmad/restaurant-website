import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

mkdirSync('src/assets/food', { recursive: true });
mkdirSync('src/assets/space', { recursive: true });
mkdirSync('src/assets/brand', { recursive: true });
mkdirSync('src/assets/media', { recursive: true });

const dishes = [
  'ribeye',
  'salmon',
  'pasta',
  'gnocchi',
  'beet',
  'bread',
  'strawberry',
  'chocolate',
  'panna',
  'cocktail',
  'negroni',
  'vegetables',
  'farro',
  'chicken',
  'lamb',
  'squash',
  'crab',
  'cacio',
  'elderflower',
];

for (const key of dishes) {
  await sharp(`src/assets/photos/${key}.jpg`)
    .resize(1000, 1250, { fit: 'cover', position: 'centre' })
    .webp({ quality: 80 })
    .toFile(`src/assets/food/${key}.webp`);
  console.log(`food/${key}.webp`);
}

for (const [key, width, height] of [
  ['chef', 1000, 1250],
  ['interior', 1600, 1000],
  ['table', 1600, 1000],
  ['vegetables', 1200, 900],
]) {
  await sharp(`src/assets/photos/${key}.jpg`)
    .resize(width, height, { fit: 'cover', position: 'centre' })
    .webp({ quality: 80 })
    .toFile(`src/assets/space/${key}.webp`);
  console.log(`space/${key}.webp`);
}

for (const key of ['gallery01', 'gallery02', 'gallery03', 'gallery04']) {
  await sharp(`src/assets/${key}.png`)
    .resize(1200, 900, { fit: 'cover' })
    .webp({ quality: 78 })
    .toFile(`src/assets/space/${key}.webp`);
  console.log(`space/${key}.webp`);
}

for (const key of ['award01', 'award02', 'award03', 'award05']) {
  await sharp(`src/assets/${key}.png`)
    .resize(240, 240, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 82 })
    .toFile(`src/assets/brand/${key}.webp`);
  console.log(`brand/${key}.webp`);
}

await sharp('src/assets/media/hero-poster.jpg')
  .resize(1600, 900, { fit: 'cover' })
  .webp({ quality: 78 })
  .toFile('src/assets/media/hero-poster.webp');

console.log('media/hero-poster.webp');
