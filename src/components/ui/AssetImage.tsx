import { useState } from 'react';
import type { AssetRef } from '@/data/schema';
import { PLACEHOLDER_IMAGE, resolveAsset, resolveThumb } from '@/data/assets';
import { cn } from '@/lib/cn';
import { useImagesStore } from '@/store/images';

interface AssetImageProps {
  asset: AssetRef | null;
  variant?: 'full' | 'thumb';
  className?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
  sizes?: string;
}

export function AssetImage({
  asset,
  variant = 'full',
  className,
  loading = 'lazy',
  fetchPriority,
  sizes,
}: AssetImageProps) {
  const images = useImagesStore((state) => state.images);
  const resolved = variant === 'thumb' ? resolveThumb(asset, images) : resolveAsset(asset, images);
  const [failed, setFailed] = useState(false);

  return (
    <img
      src={failed ? PLACEHOLDER_IMAGE : resolved.src}
      alt={resolved.alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      sizes={sizes}
      className={cn('h-full w-full object-cover', className)}
      onError={() => setFailed(true)}
    />
  );
}
