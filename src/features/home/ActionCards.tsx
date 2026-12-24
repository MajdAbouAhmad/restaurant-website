import { Link } from 'react-router';
import { ArrowRight, MapPin, ShoppingBag, UtensilsCrossed } from 'lucide-react';

const actions = [
  {
    title: 'Check the menu',
    description: 'Twenty-one dishes, five categories, and a rotating bite of the day.',
    to: '/menu',
    label: 'Browse the menu',
    Icon: UtensilsCrossed,
  },
  {
    title: 'Place an order',
    description: 'Delivery in about 45 minutes, or pick it up at either Portland room.',
    to: '/order',
    label: 'Start an order',
    Icon: ShoppingBag,
  },
  {
    title: 'Find a location',
    description: 'Alder Street for the full room, Pearl District for a longer wine list.',
    to: '/locations',
    label: 'See locations',
    Icon: MapPin,
  },
];

export function ActionCards() {
  return (
    <section aria-labelledby="actions-heading" className="bg-cream px-5 pb-20 md:px-10 md:pb-28">
      <div className="mx-auto max-w-[1400px]">
        <h2 id="actions-heading" className="sr-only">
          Plan your visit
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {actions.map(({ title, description, to, label, Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex flex-col justify-between rounded-[1.75rem] border border-ink/10 bg-white/45 p-6 transition hover:border-ink/30 hover:bg-white md:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="grid size-12 place-items-center rounded-full bg-ink text-cream transition group-hover:bg-lime group-hover:text-ink">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-5 text-moss transition group-hover:translate-x-1 group-hover:text-ink"
                />
              </div>
              <div className="mt-10">
                <h3 className="font-display text-3xl tracking-tight">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-moss">{description}</p>
                <span className="mt-5 inline-block text-[10px] font-bold uppercase tracking-[.18em] text-olive">
                  {label}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
