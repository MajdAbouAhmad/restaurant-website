import { Plus } from 'lucide-react';
import type { MenuItem } from '@/data/schema';
import { AssetImage } from '@/components/ui/AssetImage';
import { DietBadges } from '@/components/ui/Badge';
import { formatMoney, formatPrice } from '@/lib/money';
import { cn } from '@/lib/cn';

interface DishCardProps {
  item: MenuItem;
  onDetails: (item: MenuItem) => void;
  onAdd: (item: MenuItem) => void;
  className?: string;
  tone?: 'light' | 'dark';
}

export function DishCard({ item, onDetails, onAdd, className, tone = 'light' }: DishCardProps) {
  return (
    <article className={cn('group flex flex-col', className)}>
      <div className="relative overflow-hidden rounded-[1.5rem] bg-forest-800">
        <button
          type="button"
          onClick={() => onDetails(item)}
          className="block w-full"
          aria-label={`View details for ${item.name}`}
        >
          <AssetImage
            asset={item.image}
            className="aspect-[4/5] w-full transition duration-700 group-hover:scale-[1.04]"
          />
        </button>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4">
          <div className="flex flex-col gap-2">
            {item.featured ? (
              <span className="rounded-full bg-lime px-3 py-1 text-[9px] font-bold uppercase tracking-[.16em] text-ink">
                Bite of the day pick
              </span>
            ) : null}
            {item.ageRestricted ? (
              <span className="rounded-full bg-ink/85 px-3 py-1 text-[9px] font-bold uppercase tracking-[.16em] text-white">
                21+
              </span>
            ) : null}
          </div>
        </div>

        {!item.available ? (
          <div className="absolute inset-0 grid place-items-center bg-forest-900/70">
            <span className="rounded-full bg-cream px-4 py-2 text-[10px] font-bold uppercase tracking-[.18em] text-ink">
              Sold out
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onAdd(item)}
            className="absolute bottom-4 right-4 grid size-11 place-items-center rounded-full bg-lime text-ink transition hover:bg-white"
            aria-label={`Add ${item.name} to your order`}
          >
            <Plus aria-hidden="true" className="size-5" />
          </button>
        )}

        <span className="absolute bottom-4 left-4 rounded-full bg-cream/95 px-3 py-1.5 font-display text-lg italic text-ink">
          {formatPrice(item.priceCents)}
        </span>
      </div>

      <div className="mt-5 flex flex-1 flex-col">
        <button type="button" onClick={() => onDetails(item)} className="text-left">
          <h3
            className={cn(
              'font-display text-2xl leading-tight tracking-tight transition group-hover:text-olive',
              tone === 'dark' && 'text-cream group-hover:text-lime',
            )}
          >
            {item.name}
          </h3>
        </button>
        <p
          className={cn(
            'mt-2 line-clamp-2 text-sm leading-6 text-moss',
            tone === 'dark' && 'text-white/55',
          )}
        >
          {item.description}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <DietBadges diet={item.diet} tone={tone} />
          <span
            className={cn(
              'text-xs font-semibold text-moss',
              tone === 'dark' && 'text-white/60',
            )}
          >
            {formatMoney(item.priceCents)}
          </span>
        </div>
      </div>
    </article>
  );
}
