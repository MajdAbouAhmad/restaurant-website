import {
  IMAGE_FULL_EDGE,
  IMAGE_FULL_MAX_BYTES,
  IMAGE_THUMB_EDGE,
  IMAGE_THUMB_MAX_BYTES,
  MAX_UPLOAD_SOURCE_BYTES,
  type AssetRef,
  type CatalogState,
} from '@/data/schema';

/** Every uploaded photo id still referenced by a dish, location, or content block. */
export function collectReferencedImageIds(catalog: CatalogState): Set<string> {
  const ids = new Set<string>();
  const collect = (asset: AssetRef | null | undefined) => {
    if (asset?.kind === 'upload') ids.add(asset.imageId);
  };
  catalog.items.forEach((item) => collect(item.image));
  catalog.locations.forEach((location) => collect(location.image));
  catalog.site.story.images.forEach(collect);
  catalog.site.gallery.forEach(collect);
  catalog.site.awards.forEach((award) => collect(award.image));
  return ids;
}

export type ImageErrorCode = 'type' | 'size' | 'decode' | 'encode';

export class ImageProcessingError extends Error {
  code: ImageErrorCode;

  constructor(code: ImageErrorCode, message: string) {
    super(message);
    this.name = 'ImageProcessingError';
    this.code = code;
  }
}

export interface ProcessedImage {
  fullDataUrl: string;
  thumbDataUrl: string;
  width: number;
  height: number;
  bytes: number;
}

const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function isAcceptedImageType(type: string): boolean {
  return ACCEPTED_TYPES.has(type);
}

function dataUrlBytes(dataUrl: string): number {
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  return Math.ceil((base64.length * 3) / 4);
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new ImageProcessingError('encode', 'Could not read the image.'));
    reader.readAsDataURL(blob);
  });
}

async function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      // fall through to <img>
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new ImageProcessingError('decode', 'That file could not be read as an image.'));
    };
    image.src = url;
  });
}

function draw(
  source: ImageBitmap | HTMLImageElement,
  sourceWidth: number,
  sourceHeight: number,
  maxEdge: number,
): HTMLCanvasElement {
  const scale = Math.min(1, maxEdge / Math.max(sourceWidth, sourceHeight));
  const width = Math.max(1, Math.round(sourceWidth * scale));
  const height = Math.max(1, Math.round(sourceHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new ImageProcessingError('encode', 'This browser could not prepare the image.');
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, width, height);
  return canvas;
}

async function encode(
  canvas: HTMLCanvasElement,
  maxBytes: number,
): Promise<{ dataUrl: string; bytes: number }> {
  const qualities = [0.84, 0.74, 0.64, 0.54, 0.46];
  let last: { dataUrl: string; bytes: number } | null = null;

  for (const quality of qualities) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', quality),
    );
    if (!blob) continue;
    const dataUrl = await blobToDataUrl(blob);
    const bytes = dataUrlBytes(dataUrl);
    last = { dataUrl, bytes };
    if (bytes <= maxBytes) return last;
  }

  if (!last) throw new ImageProcessingError('encode', 'This browser could not compress the image.');
  return last;
}

/**
 * Resize + compress a CMS upload to two WebP data URLs.
 * Caps: full ≤ 350 KB at 1400 px, thumb ≤ 60 KB at 480 px.
 */
export async function processImageFile(file: File): Promise<ProcessedImage> {
  if (!isAcceptedImageType(file.type)) {
    throw new ImageProcessingError('type', 'Use a JPG, PNG, or WebP image.');
  }
  if (file.size > MAX_UPLOAD_SOURCE_BYTES) {
    throw new ImageProcessingError('size', 'That image is too large. Try one under 8 MB.');
  }

  const bitmap = await loadBitmap(file);
  const sourceWidth = 'width' in bitmap ? bitmap.width : 0;
  const sourceHeight = 'height' in bitmap ? bitmap.height : 0;
  if (!sourceWidth || !sourceHeight) {
    throw new ImageProcessingError('decode', 'That image has no readable dimensions.');
  }

  const fullCanvas = draw(bitmap, sourceWidth, sourceHeight, IMAGE_FULL_EDGE);
  const thumbCanvas = draw(bitmap, sourceWidth, sourceHeight, IMAGE_THUMB_EDGE);
  if ('close' in bitmap) bitmap.close();

  const full = await encode(fullCanvas, IMAGE_FULL_MAX_BYTES);
  const thumb = await encode(thumbCanvas, IMAGE_THUMB_MAX_BYTES);

  return {
    fullDataUrl: full.dataUrl,
    thumbDataUrl: thumb.dataUrl,
    width: fullCanvas.width,
    height: fullCanvas.height,
    bytes: full.bytes,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
