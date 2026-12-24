import { Bike, ChefHat, ShoppingBag } from 'lucide-react';
import { formatMoney } from '@/lib/money';
import { useSite } from '@/store/selectors';

export function DeliverySteps() {
  const site = useSite();
  const { delivery } = site;
  const steps = [
    {
      number: '01',
      title: 'Choose your bites',
      body: 'Build a bag from the full menu. Delivery is available across eleven Portland ZIPs; pickup has no minimum.',
      Icon: ShoppingBag,
    },
    {
      number: '02',
      title: 'We fire it up',
      body: `Most orders leave the kitchen in about ${delivery.prepMinutes} minutes. You can track the status from your confirmation page.`,
      Icon: ChefHat,
    },
    {
      number: '03',
      title: 'At your door',
      body: `Delivery takes roughly ${delivery.deliveryMinutes} minutes. Free over ${formatMoney(delivery.freeOverCents)}; otherwise ${formatMoney(delivery.feeCents)}.`,
      Icon: Bike,
    },
  ];

  return (
    <section aria-labelledby="delivery-heading" className="bg-cream px-5 py-20 md:px-10 md:py-28">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-8 md:grid-cols-[1fr_1.4fr] md:items-end">
          <div>
            <p className="eyebrow text-olive">Dinner, handled</p>
            <h2
              id="delivery-heading"
              className="mt-4 font-display text-[clamp(2.8rem,5vw,5rem)] leading-[.9] tracking-[-.04em]"
            >
              From our fire
              <span className="block italic text-olive">to your table.</span>
            </h2>
          </div>
          <p className="max-w-lg text-sm leading-7 text-moss md:justify-self-end">
            Order for delivery or pick up at either location. This is a portfolio demo, so no
            payment is taken and no food is actually cooked — but the whole flow works.
          </p>
        </div>

        <ol className="mt-14 grid gap-4 md:grid-cols-3">
          {steps.map(({ number, title, body, Icon }) => (
            <li
              key={number}
              className="rounded-[1.75rem] border border-ink/10 bg-white/45 p-6 md:p-8"
            >
              <div className="flex items-center justify-between">
                <span aria-hidden="true" className="font-display text-4xl italic text-olive/85">
                  {number}
                </span>
                <span className="grid size-11 place-items-center rounded-full bg-ink text-cream">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
              </div>
              <h3 className="mt-8 font-display text-2xl tracking-tight">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-moss">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
