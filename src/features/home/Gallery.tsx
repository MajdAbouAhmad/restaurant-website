import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { cn } from '@/lib/cn';
import { useSite } from '@/store/selectors';

export function Gallery() {
  const site = useSite();
  const [index, setIndex] = useState<number | null>(null);
  const photos = site.gallery;
  const open = index !== null;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        setIndex((value) => (value === null ? 0 : (value + 1) % photos.length));
      }
      if (event.key === 'ArrowLeft') {
        setIndex((value) =>
          value === null ? 0 : (value - 1 + photos.length) % photos.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, photos.length]);

  if (photos.length === 0) return null;
  const current = index === null ? null : photos[index];

  return (
    <section aria-labelledby="gallery-heading" className="bg-forest-800 px-5 py-24 text-cream md:px-10 md:py-32">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-lime">The room</p>
            <h2
              id="gallery-heading"
              className="mt-4 font-display text-[clamp(3rem,6vw,6rem)] leading-[.85] tracking-[-.04em]"
            >
              A look inside
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-6 text-white/50">
            Warm light, open fire, and plates that never quite survive the walk to the table.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((asset, photoIndex) => (
            <button
              key={`${asset.kind}-${photoIndex}`}
              type="button"
              onClick={() => setIndex(photoIndex)}
              className={cn(
                'group relative overflow-hidden rounded-2xl bg-forest-900',
                photoIndex === 0 && 'sm:col-span-2',
              )}
              aria-label={`Open photo: ${asset.alt}`}
            >
              <AssetImage
                asset={asset}
                className={cn(
                  'w-full transition duration-700 group-hover:scale-[1.03]',
                  photoIndex === 0 ? 'aspect-[16/9]' : 'aspect-[4/3]',
                )}
              />
              <span className="absolute inset-0 bg-forest-900/0 transition group-hover:bg-forest-900/15" />
            </button>
          ))}
        </div>
      </div>

      <Dialog
        open={open}
        onClose={() => setIndex(null)}
        title={current?.alt ?? 'Gallery'}
        description={index !== null ? `Photo ${index + 1} of ${photos.length}` : undefined}
        size="xl"
        footer={
          <div className="flex w-full items-center justify-between gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setIndex((value) =>
                  value === null ? 0 : (value - 1 + photos.length) % photos.length,
                )
              }
              icon={<ArrowLeft aria-hidden="true" className="size-4" />}
            >
              Previous
            </Button>
            <span className="text-[10px] font-bold uppercase tracking-[.18em] text-moss">
              {index !== null ? index + 1 : 0} / {photos.length}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setIndex((value) => (value === null ? 0 : (value + 1) % photos.length))
              }
            >
              Next
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          </div>
        }
      >
        {current ? (
          <div className="overflow-hidden rounded-2xl bg-forest-900">
            <AssetImage asset={current} className="max-h-[60vh] w-full object-contain" />
          </div>
        ) : null}
      </Dialog>
    </section>
  );
}
