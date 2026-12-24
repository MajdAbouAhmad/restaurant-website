import { ChevronDown } from 'lucide-react';
import { formatMoney } from '@/lib/money';
import { useSite } from '@/store/selectors';

export function Faq() {
  const site = useSite();
  const questions = [
    {
      q: 'Where do you deliver?',
      a: `We deliver to ${site.delivery.radiusZips.length} Portland ZIPs including 97205, 97209, and 97214. Delivery is ${formatMoney(site.delivery.feeCents)} and free over ${formatMoney(site.delivery.freeOverCents)}. Outside that area, pickup is always available.`,
    },
    {
      q: 'Is there a minimum order?',
      a: `Delivery has a ${formatMoney(site.delivery.minOrderCents)} minimum. Pickup has no minimum — order a single dessert if that’s the kind of evening you’re having.`,
    },
    {
      q: 'Can you handle allergies?',
      a: 'Tell us in the checkout note and call the restaurant before ordering. The menu lists common allergens, but the kitchen is not a medical facility and we cannot guarantee zero cross-contact.',
    },
    {
      q: 'Do you take reservations?',
      a: 'Alder Street keeps most of the room for walk-ins, with a handful of tables bookable by phone. Pearl District is smaller, so reservations are recommended there.',
    },
    {
      q: 'Where should I park?',
      a: 'There is metered street parking on Alder and a paid garage one block east. The Pearl room has a lot behind the building after 5 pm.',
    },
    {
      q: 'Can you host a large party?',
      a: 'Yes — the Alder Street back room seats up to 22 for a family-style menu. Call at least a week ahead and we’ll build something seasonal for you.',
    },
  ];

  return (
    <div className="divide-y divide-ink/10 border-y border-ink/10">
      {questions.map((item) => (
        <details key={item.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-display text-xl tracking-tight marker:hidden">
            {item.q}
            <ChevronDown
              aria-hidden="true"
              className="size-4 shrink-0 text-olive transition group-open:rotate-180"
            />
          </summary>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-moss">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
