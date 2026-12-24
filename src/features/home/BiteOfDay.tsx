import type { MenuItem } from '@/data/schema';
import { ArrowRight, Flame } from 'lucide-react';
import { AppLink } from '@/components/ui/AppLink';
import { AssetImage } from '@/components/ui/AssetImage';
import { DietBadges } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LinkButton } from '@/components/ui/LinkButton';
import { getBiteOfDay } from '@/lib/bite';
import { RESTAURANT_TZ } from '@/data/schema';
import { formatMoney } from '@/lib/money';
import { useTodayKey } from '@/hooks/useClock';
import { useCatalogStore } from '@/store/catalog';
import { useSite } from '@/store/selectors';

interface BiteOfDayProps {
  onDetails: (item: MenuItem) => void;
  onAdd: (item: MenuItem) => void;
}

export function BiteOfDay({ onDetails, onAdd }: BiteOfDayProps) {
  useTodayKey();
  const site = useSite();
  const items = useCatalogStore((state) => state.items);
  const biteOverrides = useCatalogStore((state) => state.biteOverrides);
  const bite = getBiteOfDay({ items, biteOverrides });
  const dateLabel = new Intl.DateTimeFormat('en-US', {
    timeZone: RESTAURANT_TZ,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  if (!bite) return null;

  return (
    <section
      id="bite"
      className="relative z-10 rounded-t-[2.5rem] bg-cream px-5 pb-16 pt-14 shadow-[0_-24px_60px_rgba(5,13,8,.22)] md:rounded-t-[4rem] md:px-10 md:pt-24"
    >
      <div className="mx-auto max-w-[1400px]">
        {site.announcement.enabled && site.announcement.text ? (
          <AppLink
            to={site.announcement.href || '/menu'}
            className="mb-8 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-cream transition hover:bg-olive"
          >
            {site.announcement.text}
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </AppLink>
        ) : null}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow flex items-center gap-2 text-olive">
              <Flame aria-hidden="true" className="size-3.5" />
              Bite of the day
            </p>
            <h2 className="mt-4 max-w-2xl font-display text-[clamp(2.8rem,5vw,5rem)] leading-[.9] tracking-[-.04em]">
              Today’s reason to <span className="italic text-olive">come in.</span>
            </h2>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-moss">{dateLabel}</p>
        </div>

        <div className="mt-10 grid overflow-hidden rounded-[2rem] border border-ink/10 bg-white/55 md:grid-cols-[1.05fr_1fr]">
          <div className="relative min-h-64 bg-forest-800 md:min-h-[26rem]">
            <AssetImage asset={bite.image} className="h-full w-full object-cover" />
            <span className="absolute left-5 top-5 rounded-full bg-lime px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.18em] text-ink">
              Featured today
            </span>
          </div>
          <div className="flex flex-col justify-center p-6 md:p-12">
            <DietBadges diet={bite.diet} />
            <h3 className="mt-4 font-display text-[clamp(2.2rem,3.4vw,3.4rem)] leading-[.95] tracking-[-.035em]">
              {bite.name}
            </h3>
            <p className="mt-4 max-w-md text-sm leading-7 text-moss">{bite.description}</p>
            <p className="mt-6 font-display text-3xl italic text-olive">
              {formatMoney(bite.priceCents)}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button onClick={() => onAdd(bite)} disabled={!bite.available}>
                {bite.available ? 'Add to order' : 'Sold out'}
              </Button>
              <Button variant="outline" onClick={() => onDetails(bite)}>
                Details
              </Button>
              <LinkButton to="/menu" variant="ghost" className="group">
                Full menu
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition group-hover:translate-x-0.5"
                />
              </LinkButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
