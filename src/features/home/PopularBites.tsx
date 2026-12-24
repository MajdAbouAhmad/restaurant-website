import { useRef } from 'react';
import type { MenuItem } from '@/data/schema';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { DishCard } from '@/features/menu/DishCard';
import { useMenuItems } from '@/store/selectors';

interface PopularBitesProps {
  onDetails: (item: MenuItem) => void;
  onAdd: (item: MenuItem) => void;
}

export function PopularBites({ onDetails, onAdd }: PopularBitesProps) {
  const items = useMenuItems();
  const carouselRef = useRef<HTMLDivElement>(null);
  const popular = items
    .filter((item) => item.available)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.sort - b.sort)
    .slice(0, 7);

  const scroll = (direction: number) => {
    const node = carouselRef.current;
    if (!node) return;
    node.scrollBy({ left: node.clientWidth * 0.72 * direction, behavior: 'smooth' });
  };

  if (popular.length === 0) return null;

  return (
    <section id="popular" className="bg-forest-700 py-24 text-cream md:py-36">
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <div className="mb-14 flex items-end justify-between gap-8 md:mb-20">
          <div>
            <p className="eyebrow mb-5 text-lime">From our kitchen</p>
            <h2 className="font-display text-[clamp(3.4rem,7vw,7rem)] leading-[.82] tracking-[-.04em]">
              Popular bites
            </h2>
          </div>
          <div className="hidden gap-3 sm:flex">
            <button
              type="button"
              onClick={() => scroll(-1)}
              aria-label="Previous dishes"
              className="grid size-12 place-items-center rounded-full border border-white/30 text-white transition hover:bg-lime hover:text-ink"
            >
              <ArrowLeft aria-hidden="true" className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              aria-label="Next dishes"
              className="grid size-12 place-items-center rounded-full border border-white/30 text-white transition hover:bg-lime hover:text-ink"
            >
              <ArrowRight aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={carouselRef}
        className="hide-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-5 md:gap-8 md:px-[max(2.5rem,calc((100vw-1500px)/2+2.5rem))]"
      >
        {popular.map((item) => (
          <DishCard
            key={item.id}
            item={item}
            tone="dark"
            onDetails={onDetails}
            onAdd={onAdd}
            className="w-[82vw] max-w-[430px] shrink-0 snap-start"
          />
        ))}
      </div>
      <p className="mx-auto mt-6 max-w-[1500px] px-5 text-[10px] font-bold uppercase tracking-[.22em] text-white/50 md:px-10">
        Drag or swipe to explore
      </p>
    </section>
  );
}
