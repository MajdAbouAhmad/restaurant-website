import { Link } from 'react-router';
import { ArrowRight, MapPin, ReceiptText, ShoppingBag } from 'lucide-react';
import { LinkButton } from '@/components/ui/LinkButton';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatMoney } from '@/lib/money';
import { formatDateTime } from '@/lib/hours';
import { useCurrentUser, useUserOrders } from '@/store/selectors';

export function AccountOverviewPage() {
  const user = useCurrentUser();
  const orders = useUserOrders();
  const latest = orders[0];
  const defaultAddress =
    user?.addresses.find((address) => address.isDefault) ?? user?.addresses[0];

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_.8fr]">
      <div className="space-y-6">
        <section className="rounded-[1.75rem] border border-ink/10 bg-white/55 p-6 md:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-3xl tracking-tight">Recent order</h2>
            <Link
              to="/account/orders"
              className="text-[10px] font-bold uppercase tracking-[.14em] text-olive underline underline-offset-4"
            >
              All orders
            </Link>
          </div>
          {latest ? (
            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-2xl">{latest.number}</p>
                  <p className="mt-1 text-xs text-moss">{formatDateTime(latest.placedAt)}</p>
                </div>
                <StatusPill status={latest.status} fulfillment={latest.fulfillment} />
              </div>
              <ul className="divide-y divide-ink/10 border-y border-ink/10 text-sm">
                {latest.lines.map((line) => (
                  <li key={line.itemId} className="flex justify-between gap-3 py-2.5">
                    <span>
                      {line.qty} × {line.name}
                    </span>
                    <span className="font-semibold">
                      {formatMoney(line.unitPriceCents * line.qty)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm">
                  Total <strong className="font-bold">{formatMoney(latest.totals.totalCents)}</strong>
                </p>
                <LinkButton to={`/account/orders/${latest.id}`} size="sm" variant="outline">
                  View order
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </LinkButton>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-ink/20 p-6 text-center">
              <ReceiptText aria-hidden="true" className="mx-auto size-6 text-moss" />
              <p className="mt-3 font-display text-2xl">No orders yet</p>
              <p className="mt-2 text-sm text-moss">Dinner is one click away.</p>
              <LinkButton to="/menu" className="mt-5" size="sm">
                Browse the menu
              </LinkButton>
            </div>
          )}
        </section>

        <section className="rounded-[1.75rem] border border-ink/10 bg-white/55 p-6 md:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-3xl tracking-tight">Default address</h2>
            <Link
              to="/account/addresses"
              className="text-[10px] font-bold uppercase tracking-[.14em] text-olive underline underline-offset-4"
            >
              Manage
            </Link>
          </div>
          {defaultAddress ? (
            <address className="mt-5 flex gap-4 text-sm not-italic leading-6 text-moss">
              <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0 text-olive" />
              <span>
                <strong className="block font-semibold text-ink">{defaultAddress.label}</strong>
                {defaultAddress.line1}
                {defaultAddress.line2 ? `, ${defaultAddress.line2}` : ''}
                <br />
                {defaultAddress.city}, {defaultAddress.state} {defaultAddress.zip}
              </span>
            </address>
          ) : (
            <p className="mt-5 text-sm leading-6 text-moss">
              No saved address yet. Add one now and checkout will fill it in for you.
            </p>
          )}
        </section>
      </div>

      <aside className="space-y-6">
        <div className="rounded-[1.75rem] bg-forest-700 p-6 text-cream md:p-8">
          <p className="eyebrow text-lime">Quick actions</p>
          <div className="mt-5 grid gap-3">
            <Link
              to="/order"
              className="flex items-center justify-between rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold transition hover:bg-white/10"
            >
              Start an order
              <ShoppingBag aria-hidden="true" className="size-4" />
            </Link>
            <Link
              to="/account/addresses"
              className="flex items-center justify-between rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold transition hover:bg-white/10"
            >
              Edit addresses
              <MapPin aria-hidden="true" className="size-4" />
            </Link>
            <Link
              to="/locations"
              className="flex items-center justify-between rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold transition hover:bg-white/10"
            >
              Find a table
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
        <div className="rounded-[1.75rem] border border-ink/10 bg-white/55 p-6 md:p-8">
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-olive">
            Demo reminder
          </p>
          <p className="mt-3 text-sm leading-6 text-moss">
            Accounts, orders, and addresses live only in this browser tab. Close the tab and
            they’re gone — the sample data comes back next time.
          </p>
        </div>
      </aside>
    </div>
  );
}
