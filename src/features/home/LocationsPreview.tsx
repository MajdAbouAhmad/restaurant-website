import { Link } from 'react-router';
import { ArrowUpRight, MapPin } from 'lucide-react';
import type { Location } from '@/data/schema';
import { AssetImage } from '@/components/ui/AssetImage';
import { LinkButton } from '@/components/ui/LinkButton';
import { useOpenStatus } from '@/hooks/useClock';
import { useLocations } from '@/store/selectors';

function LocationPreviewCard({ location }: { location: Location }) {
  const status = useOpenStatus(location.hours);

  return (
    <article className="group overflow-hidden rounded-[1.75rem] border border-ink/10 bg-white/45">
      <div className="relative aspect-[16/9] overflow-hidden bg-forest-800">
        <AssetImage
          asset={location.image}
          className="w-full transition duration-700 group-hover:scale-[1.03]"
        />
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-cream/95 px-3 py-1 text-[9px] font-bold uppercase tracking-[.16em] text-ink">
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${status.open ? 'bg-success' : 'bg-danger'}`}
          />
          {status.label}
        </span>
      </div>
      <div className="p-6">
        <h3 className="font-display text-3xl tracking-tight">{location.name}</h3>
        <p className="mt-2 text-sm leading-6 text-moss">
          {location.address.line1}
          <br />
          {location.address.city}, {location.address.state} {location.address.zip}
        </p>
        <p className="mt-3 text-xs font-semibold text-olive">{status.detail}</p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link
            to={`/locations#${location.slug}`}
            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[.16em] text-ink underline underline-offset-4"
          >
            Details
          </Link>
          <a
            href={location.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[.16em] text-moss hover:text-ink"
          >
            Directions
            <ArrowUpRight aria-hidden="true" className="size-3" />
          </a>
        </div>
      </div>
    </article>
  );
}

export function LocationsPreview() {
  const locations = useLocations();

  return (
    <section aria-labelledby="locations-heading" className="bg-cream px-5 pb-24 md:px-10 md:pb-32">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-olive">Two rooms, one kitchen</p>
            <h2
              id="locations-heading"
              className="mt-4 font-display text-[clamp(2.8rem,5vw,5rem)] leading-[.9] tracking-[-.04em]"
            >
              Find your <span className="italic text-olive">table.</span>
            </h2>
          </div>
          <LinkButton to="/locations" variant="outline">
            <MapPin aria-hidden="true" className="size-4" />
            All locations
          </LinkButton>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {locations.slice(0, 2).map((location) => (
            <LocationPreviewCard key={location.id} location={location} />
          ))}
        </div>
      </div>
    </section>
  );
}
