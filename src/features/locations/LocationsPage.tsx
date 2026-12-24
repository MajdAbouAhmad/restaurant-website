import { ArrowUpRight, Clock, MapPin, Phone } from 'lucide-react';
import type { Location } from '@/data/schema';
import { AssetImage } from '@/components/ui/AssetImage';
import { LinkButton } from '@/components/ui/LinkButton';
import { PageHeader } from '@/components/ui/PageHeader';
import { Badge } from '@/components/ui/Badge';
import {
  WEEKDAY_KEYS,
  dayHoursLabel,
  weekdayLabel,
  zonedParts,
} from '@/lib/hours';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useOpenStatus } from '@/hooks/useClock';
import { useLocations } from '@/store/selectors';
import { CoverageChecker } from '@/features/locations/CoverageChecker';
import { Faq } from '@/features/locations/Faq';

function HoursTable({ location }: { location: Location }) {
  const today = zonedParts(new Date()).weekday;

  return (
    <table className="w-full text-left text-sm">
      <caption className="sr-only">Opening hours for {location.name}</caption>
      <thead>
        <tr className="text-[10px] uppercase tracking-[.16em] text-moss">
          <th scope="col" className="py-2 font-bold">
            Day
          </th>
          <th scope="col" className="py-2 text-right font-bold">
            Hours
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-ink/10">
        {WEEKDAY_KEYS.map((day) => (
          <tr
            key={day}
            className={day === today ? 'bg-lime/20 font-semibold text-ink' : 'text-moss'}
          >
            <th scope="row" className="py-2 font-normal">
              {weekdayLabel(day, true)}
              {day === today ? (
                <span className="ml-2 text-[9px] font-bold uppercase tracking-[.12em] text-olive">
                  Today
                </span>
              ) : null}
            </th>
            <td className="py-2 text-right">{dayHoursLabel(location.hours[day])}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function LocationCard({ location, flagship }: { location: Location; flagship: boolean }) {
  const status = useOpenStatus(location.hours);

  return (
    <article
      id={location.slug}
      className="overflow-hidden rounded-[2rem] border border-ink/10 bg-white/55"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-forest-800">
        <AssetImage asset={location.image} className="h-full w-full" />
        <div className="absolute left-5 top-5 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/95 px-3 py-1 text-[9px] font-bold uppercase tracking-[.14em] text-ink">
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-full ${status.open ? 'bg-success' : 'bg-danger'}`}
            />
            {status.label}
          </span>
          {flagship ? (
            <span className="rounded-full bg-lime px-3 py-1 text-[9px] font-bold uppercase tracking-[.14em] text-ink">
              Flagship
            </span>
          ) : null}
        </div>
      </div>

      <div className="grid gap-8 p-6 md:grid-cols-2 md:p-8">
        <div>
          <h2 className="font-display text-4xl tracking-tight">{location.name}</h2>
          <p className="mt-2 text-xs font-semibold text-olive">{status.detail}</p>
          <address className="mt-5 space-y-2 text-sm not-italic leading-6 text-moss">
            <p className="flex gap-2">
              <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0 text-olive" />
              <span>
                {location.address.line1}
                <br />
                {location.address.city}, {location.address.state} {location.address.zip}
              </span>
            </p>
            <p className="flex gap-2">
              <Phone aria-hidden="true" className="mt-1 size-4 shrink-0 text-olive" />
              <a href={`tel:${location.phone.replace(/\D/g, '')}`} className="hover:text-ink">
                {location.phone}
              </a>
            </p>
            <p className="flex gap-2">
              <Clock aria-hidden="true" className="mt-1 size-4 shrink-0 text-olive" />
              <span>{location.note ?? 'Walk-ins welcome.'}</span>
            </p>
          </address>
          <div className="mt-4 flex flex-wrap gap-2">
            {location.deliveryEnabled ? <Badge tone="success">Delivery</Badge> : null}
            {location.pickupEnabled ? <Badge tone="outline">Pickup</Badge> : null}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={location.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[10px] font-bold uppercase tracking-[.14em] text-white transition hover:bg-olive"
            >
              Get directions
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </a>
            <LinkButton to="/order" variant="outline" size="md">
              Order from here
            </LinkButton>
          </div>
        </div>
        <div>
          <HoursTable location={location} />
        </div>
      </div>
    </article>
  );
}

export function LocationsPage() {
  usePageMeta(
    'Locations',
    'Find One More Bite in Portland — Alder Street and Pearl District. Hours, directions, delivery coverage, and pickup details.',
  );
  const locations = useLocations();

  return (
    <>
      <PageHeader
        eyebrow="Find us"
        title="Two rooms,"
        accent="one kitchen."
        description="Alder Street for the full room and the open fire. Pearl District for a quieter table and a longer wine list. Both serve the same menu."
      >
        <div className="flex flex-wrap gap-3">
          <LinkButton to="/order" variant="lime">
            Order delivery
          </LinkButton>
          <LinkButton to="/menu" variant="light">
            View the menu
          </LinkButton>
        </div>
      </PageHeader>

      <section className="bg-cream px-5 py-14 md:px-10 md:py-20">
        <div className="mx-auto max-w-[1300px] space-y-8">
          {locations.map((location, index) => (
            <LocationCard key={location.id} location={location} flagship={index === 0} />
          ))}
        </div>
      </section>

      <section className="bg-forest-700 px-5 py-16 text-cream md:px-10 md:py-20">
        <div className="mx-auto grid max-w-[1300px] gap-10 md:grid-cols-[1fr_1fr] md:items-center">
          <div>
            <p className="eyebrow text-lime">Delivery area</p>
            <h2 className="mt-4 font-display text-[clamp(2.6rem,5vw,4.5rem)] leading-[.9] tracking-[-.04em]">
              Do we reach <span className="italic text-lime">your door?</span>
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-cream/60">
              Enter a ZIP code for an instant answer. No geolocation, no tracking — just a
              list we keep in the site config.
            </p>
          </div>
          <CoverageChecker tone="dark" />
        </div>
      </section>

      <section className="bg-cream px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto grid max-w-[1100px] gap-10 md:grid-cols-[.7fr_1.3fr]">
          <div>
            <p className="eyebrow text-olive">Good to know</p>
            <h2 className="mt-4 font-display text-[clamp(2.6rem,4.5vw,4rem)] leading-[.9] tracking-[-.04em]">
              Questions, <span className="italic text-olive">answered.</span>
            </h2>
            <p className="mt-5 text-sm leading-7 text-moss">
              Still curious? Call either room or email{' '}
              <a href="mailto:hello@onemorebite.com" className="underline underline-offset-2">
                hello@onemorebite.com
              </a>
              .
            </p>
          </div>
          <Faq />
        </div>
      </section>
    </>
  );
}
