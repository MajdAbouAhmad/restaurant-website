import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { dayHoursLabel } from '@/lib/hours';
import { useSite, useLocations } from '@/store/selectors';
import { BrandMark } from '@/components/layout/BrandMark';
import { NewsletterForm } from '@/features/newsletter/NewsletterForm';

const exploreLinks = [
  { label: 'Menu', to: '/menu' },
  { label: 'Order online', to: '/order' },
  { label: 'Locations', to: '/locations' },
  { label: 'Our story', to: '/about' },
  { label: 'Account', to: '/account' },
];

function InstagramGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="currentColor">
      <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5H17V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2h-2.6v3h2.6V21h3z" />
    </svg>
  );
}

export function SiteFooter() {
  const site = useSite();
  const locations = useLocations();
  const flagship = locations[0];
  const year = new Date().getFullYear();

  return (
    <footer className="bg-forest-900 px-5 pb-8 pt-16 text-white md:px-10 md:pt-24">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-12 border-b border-white/15 pb-14 md:grid-cols-[1.2fr_1fr_1fr_1.1fr] md:gap-10">
          <div>
            <BrandMark light />
            <p className="mt-6 max-w-xs text-sm leading-7 text-white/55">
              {site.brand.tagline}. Familiar food, made surprising, served in two Portland
              rooms.
            </p>
            <div className="mt-7 flex gap-3">
              {site.social.instagram ? (
                <a
                  href={site.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid size-10 place-items-center rounded-full border border-white/25 transition hover:bg-lime hover:text-ink"
                  aria-label="One More Bite on Instagram"
                >
                  <InstagramGlyph />
                </a>
              ) : null}
              {site.social.facebook ? (
                <a
                  href={site.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid size-10 place-items-center rounded-full border border-white/25 transition hover:bg-lime hover:text-ink"
                  aria-label="One More Bite on Facebook"
                >
                  <FacebookGlyph />
                </a>
              ) : null}
            </div>
          </div>

          <nav aria-label="Footer">
            <h2 className="text-[10px] font-bold uppercase tracking-[.22em] text-lime">Explore</h2>
            <ul className="mt-5 space-y-3 text-sm text-white/65">
              {exploreLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-[10px] font-bold uppercase tracking-[.22em] text-lime">Visit</h2>
            {flagship ? (
              <address className="mt-5 space-y-3 text-sm not-italic leading-6 text-white/65">
                <p>
                  {flagship.address.line1}
                  <br />
                  {flagship.address.city}, {flagship.address.state} {flagship.address.zip}
                </p>
                <p>
                  <a href={`tel:${flagship.phone.replace(/\D/g, '')}`} className="hover:text-white">
                    {flagship.phone}
                  </a>
                </p>
                <p>
                  <a
                    href={`mailto:${site.contact.email}`}
                    className="inline-flex items-center gap-1 hover:text-white"
                  >
                    {site.contact.email}
                    <ArrowUpRight aria-hidden="true" className="size-3" />
                  </a>
                </p>
              </address>
            ) : null}
            <p className="mt-5 text-xs leading-6 text-white/50">
              Tue–Sun · {dayHoursLabel(site.hours.tue)}
              <br />
              {site.hours.mon.open ? '' : 'Closed Mondays'}
            </p>
          </div>

          <div>
            <h2 className="text-[10px] font-bold uppercase tracking-[.22em] text-lime">Stay close</h2>
            <p className="mt-5 text-sm leading-6 text-white/60">{site.newsletter.heading}</p>
            <NewsletterForm tone="dark" compact className="mt-5" />
          </div>
        </div>

        <div className="flex flex-col gap-5 pt-7 text-[10px] uppercase tracking-[.14em] text-white/50 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {site.brand.name} · Portland, Oregon
          </p>
          <p className="normal-case tracking-normal">
            Portfolio demo · no real orders or payments · data clears when this tab closes.
          </p>
          <p className="normal-case tracking-normal">
            Photography via{' '}
            <a
              href="https://unsplash.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-white"
            >
              Unsplash
            </a>
            . Prices in USD; Oregon has no sales tax.
          </p>
        </div>
      </div>
    </footer>
  );
}
