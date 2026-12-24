import { Link } from 'react-router';
import { ReceiptText } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { LinkButton } from '@/components/ui/LinkButton';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatMoney } from '@/lib/money';
import { formatDateTime } from '@/lib/hours';
import { useUserOrders } from '@/store/selectors';

export function AccountOrdersPage() {
  const orders = useUserOrders();

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={<ReceiptText aria-hidden="true" className="size-6" />}
        title="No orders yet"
        message="Your order history will appear here after your first checkout. The seeded demo account already has one sample order."
        action={<LinkButton to="/menu">Browse the menu</LinkButton>}
      />
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="font-display text-3xl tracking-tight">Order history</h2>
      <ul className="space-y-4">
        {orders.map((order) => (
          <li
            key={order.id}
            className="rounded-[1.5rem] border border-ink/10 bg-white/55 p-5 transition hover:border-ink/25 md:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-display text-2xl tracking-tight">{order.number}</p>
                <p className="mt-1 text-xs text-moss">
                  {formatDateTime(order.placedAt)} ·{' '}
                  {order.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'} ·{' '}
                  {order.lines.reduce((sum, line) => sum + line.qty, 0)} items
                </p>
              </div>
              <StatusPill status={order.status} fulfillment={order.fulfillment} />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4">
              <p className="text-sm">
                <span className="text-moss">Total</span>{' '}
                <strong className="font-bold">{formatMoney(order.totals.totalCents)}</strong>
              </p>
              <Link
                to={`/account/orders/${order.id}`}
                className="text-[10px] font-bold uppercase tracking-[.14em] text-olive underline underline-offset-4"
              >
                View receipt
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
