// Re-encodes the hero clip and extracts a poster frame.
//
// The original (multi-megabyte) source clip is not committed to the repo, so
// pass it in explicitly:
//
//   node scripts/compress-video.mjs path/to/source.mp4
//
// Outputs: src/assets/media/hero.mp4 (~1.3 MB, 1280px wide, muted)
//          src/assets/media/hero-poster.jpg
//          src/assets/media/hero-poster.webp (used by the app)
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import ffmpeg from 'ffmpeg-static';
import sharp from 'sharp';

const input = process.argv[2];

if (!input || !existsSync(input)) {
  console.error('Usage: node scripts/compress-video.mjs <source.mp4>');
  console.error('The source clip is intentionally not committed; point this at any local MP4.');
  process.exit(1);
}

mkdirSync('src/assets/media', { recursive: true });

const output = 'src/assets/media/hero.mp4';

const result = spawnSync(
  ffmpeg,
  [
    '-y',
    '-i',
    input,
    '-vf',
    'scale=1280:-2',
    '-c:v',
    'libx264',
    '-crf',
    '28',
    '-preset',
    'slow',
    '-an',
    '-movflags',
    '+faststart',
    output,
  ],
  { stdio: 'inherit' },
);

if (result.status !== 0) process.exit(result.status ?? 1);

const poster = spawnSync(
  ffmpeg,
  ['-y', '-ss', '1', '-i', output, '-frames:v', '1', '-vf', 'scale=1600:-2', 'src/assets/media/hero-poster.jpg'],
  { stdio: 'inherit' },
);

if (poster.status !== 0) process.exit(poster.status ?? 1);

// The app imports hero-poster.webp, so generate it here as well as in
// optimize-images.mjs — re-encoding the clip alone is then enough.
await sharp('src/assets/media/hero-poster.jpg')
  .resize(1600, 900, { fit: 'cover' })
  .webp({ quality: 78 })
  .toFile('src/assets/media/hero-poster.webp');

console.log('Wrote src/assets/media/hero.mp4, hero-poster.jpg, and hero-poster.webp');
