import { useParams } from 'react-router';
import { CheckCircle2, Printer, ShoppingBag } from 'lucide-react';
import { LinkButton } from '@/components/ui/LinkButton';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatDateTime } from '@/lib/hours';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useCurrentUser, useOrder } from '@/store/selectors';
import { OrderReceipt } from '@/features/orders/OrderReceipt';
import { OrderTimeline } from '@/features/orders/OrderTimeline';
import { statusLabel } from '@/lib/orders';
import { useSite } from '@/store/selectors';

export function OrderConfirmationPage() {
  usePageMeta('Order confirmed', 'Your One More Bite order confirmation and live status.', {
    noindex: true,
  });
  const { orderId } = useParams<{ orderId: string }>();
  const order = useOrder(orderId);
  const user = useCurrentUser();
  const site = useSite();

  if (!order) {
    return (
      <div className="bg-cream px-5 pb-24 pt-32 md:px-10 md:pt-40">
        <div className="mx-auto max-w-3xl">
          <EmptyState
            icon={<ShoppingBag aria-hidden="true" className="size-6" />}
            title="We can’t find that order"
            message="Orders live only in the browser tab where they were placed. If you closed or reloaded in a new tab, the order is gone — but the menu is right here."
            action={<LinkButton to="/menu">Browse the menu</LinkButton>}
          />
        </div>
      </div>
    );
  }

  const eta =
    order.fulfillment === 'pickup'
      ? `Ready in about ${site.delivery.prepMinutes} minutes`
      : `About ${site.delivery.prepMinutes + site.delivery.deliveryMinutes} minutes`;

  return (
    <div className="bg-cream">
      <header className="bg-forest-800 px-5 pb-14 pt-32 text-cream md:px-10 md:pb-20 md:pt-40">
        <div className="mx-auto max-w-[1200px]">
          <p className="inline-flex items-center gap-2 rounded-full bg-lime/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.18em] text-lime">
            <CheckCircle2 aria-hidden="true" className="size-3.5" />
            Order confirmed
          </p>
          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="font-display text-[clamp(3rem,6vw,6rem)] leading-[.85] tracking-[-.045em]">
                It’s in the <span className="italic text-lime">kitchen.</span>
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-cream/60">
                Order <strong className="font-semibold text-cream">{order.number}</strong> ·{' '}
                {order.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'} · {eta}. This is a
                demo, so nothing was charged and no food is actually cooking.
              </p>
            </div>
            <div className="shrink-0">
              <StatusPill status={order.status} fulfillment={order.fulfillment} />
              <p className="mt-3 text-xs text-cream/50">
                Placed {formatDateTime(order.placedAt)}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="px-5 py-12 md:px-10 md:py-16">
        <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <section aria-labelledby="timeline-heading" className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2 id="timeline-heading" className="font-display text-3xl tracking-tight">
                Order status
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-[.16em] text-moss">
                Updates live
              </span>
            </div>
            <div aria-live="polite" aria-atomic="true">
              <p className="sr-only">
                Current status: {statusLabel(order.status, order.fulfillment)}
              </p>
              <OrderTimeline order={order} />
            </div>
            <p className="rounded-2xl bg-ink/5 p-4 text-xs leading-5 text-moss">
              Demo orders move automatically: received, then into the kitchen after a minute,
              then out for delivery or ready for pickup. An owner update pauses the timer.
            </p>
          </section>

          <section aria-labelledby="receipt-heading" className="space-y-5">
            <h2 id="receipt-heading" className="font-display text-3xl tracking-tight">
              Receipt
            </h2>
            <div className="rounded-[1.75rem] border border-ink/10 bg-white/55 p-6 md:p-8">
              <OrderReceipt order={order} />
            </div>
            <div className="flex flex-wrap gap-3">
              <LinkButton to="/menu" variant="primary">
                Back to the menu
              </LinkButton>
              {user ? (
                <LinkButton to="/account/orders" variant="outline">
                  Order history
                </LinkButton>
              ) : (
                <LinkButton to="/login" variant="outline">
                  Create an account
                </LinkButton>
              )}
              <Button
                variant="ghost"
                onClick={() => window.print()}
                icon={<Printer aria-hidden="true" className="size-4" />}
              >
                Print receipt
              </Button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
