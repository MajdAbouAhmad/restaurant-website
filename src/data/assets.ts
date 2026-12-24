import heroPosterUrl from '@/assets/media/hero-poster.webp?url';
import heroVideoUrl from '@/assets/media/hero.mp4?url';
import type { AssetRef, ImageRecord } from '@/data/schema';

/**
 * Every photo is bundled with the app. Vite fingerprints each file and returns
 * its public URL, so the demo never depends on a third-party image host.
 */
const modules = import.meta.glob('../assets/{food,space,brand}/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

// Keys include the folder ("food/ribeye", "space/interior", "brand/award01")
// so identically named files in different folders never collide.
const keyFromPath = (path: string) => {
  const relative = path.replace(/^.*\/assets\//, '').replace(/^\.\.\/assets\//, '');
  return relative.replace(/\.webp$/, '');
};

export const SEED_IMAGES: Record<string, string> = Object.fromEntries(
  Object.entries(modules).map(([path, url]) => [keyFromPath(path), url]),
);

export const HERO_VIDEO = heroVideoUrl;
export const HERO_POSTER = heroPosterUrl;

export const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000"><rect width="800" height="1000" fill="#182b1e"/><circle cx="400" cy="470" r="150" fill="none" stroke="#d6f06f" stroke-width="3"/><path d="M280 560c80-30 110-110 120-220 10 110 50 190 120 220M310 610h180" fill="none" stroke="#d6f06f" stroke-width="6" stroke-linecap="round"/><text x="400" y="720" text-anchor="middle" fill="#f0ecdf" font-family="Georgia,serif" font-size="34">One More Bite</text></svg>',
  );

export function seedImageUrl(key: string): string {
  return SEED_IMAGES[key] ?? PLACEHOLDER_IMAGE;
}

export function resolveAsset(
  ref: AssetRef | null | undefined,
  images: Record<string, ImageRecord> = {},
): { src: string; alt: string } {
  if (!ref) return { src: PLACEHOLDER_IMAGE, alt: 'Placeholder dish illustration' };
  if (ref.kind === 'seed') return { src: seedImageUrl(ref.key), alt: ref.alt };
  const upload = images[ref.imageId];
  if (!upload) return { src: PLACEHOLDER_IMAGE, alt: ref.alt || 'Photo unavailable' };
  return { src: upload.fullDataUrl, alt: ref.alt || upload.alt };
}

export function resolveThumb(
  ref: AssetRef | null | undefined,
  images: Record<string, ImageRecord> = {},
): { src: string; alt: string } {
  if (ref?.kind === 'upload') {
    const upload = images[ref.imageId];
    if (upload) return { src: upload.thumbDataUrl, alt: ref.alt || upload.alt };
  }
  return resolveAsset(ref, images);
}
