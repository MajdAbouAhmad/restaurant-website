import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { LinkButton } from '@/components/ui/LinkButton';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatDateTime } from '@/lib/hours';
import { MESSAGES } from '@/lib/messages';
import { useCartStore } from '@/store/cart';
import { useMenuItems, useUserOrders } from '@/store/selectors';
import { useUIStore } from '@/store/ui';
import { OrderReceipt } from '@/features/orders/OrderReceipt';
import { OrderTimeline } from '@/features/orders/OrderTimeline';

export function AccountOrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const orders = useUserOrders();
  const order = orders.find((entry) => entry.id === orderId);
  const items = useMenuItems();
  const add = useCartStore((state) => state.add);
  const openCart = useUIStore((state) => state.openCart);
  const pushToast = useUIStore((state) => state.pushToast);
  const navigate = useNavigate();

  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        message="That order isn’t part of this account in this tab. Check your order history or start a new order."
        action={<LinkButton to="/account/orders">Back to order history</LinkButton>}
      />
    );
  }

  const reorder = () => {
    const missing: string[] = [];
    let added = 0;
    for (const line of order.lines) {
      const item = items.find((entry) => entry.id === line.itemId);
      if (!item || !item.available) {
        missing.push(line.name);
        continue;
      }
      if (add(item.id, line.qty)) added += 1;
    }
    if (added === 0) {
      pushToast({ tone: 'error', message: 'None of those dishes are available right now.' });
      return;
    }
    if (missing.length > 0) {
      pushToast({
        tone: 'info',
        message: `${added} item${added === 1 ? '' : 's'} added. Unavailable: ${missing.join(', ')}.`,
        actionLabel: 'View cart',
        action: openCart,
      });
    } else {
      pushToast({
        tone: 'success',
        message: 'The whole order is back in your bag.',
        actionLabel: 'View cart',
        action: openCart,
      });
    }
    navigate('/order');
  };

  return (
    <div className="space-y-8">
      <div>
        <LinkButton to="/account/orders" variant="ghost" size="sm">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Order history
        </LinkButton>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-4xl tracking-tight">{order.number}</h2>
            <p className="mt-2 text-sm text-moss">
              Placed {formatDateTime(order.placedAt)} ·{' '}
              {order.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'}
            </p>
          </div>
          <StatusPill status={order.status} fulfillment={order.fulfillment} />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
        <section className="rounded-[1.75rem] border border-ink/10 bg-white/55 p-6 md:p-8">
          <h3 className="font-display text-2xl tracking-tight">Receipt</h3>
          <div className="mt-5">
            <OrderReceipt order={order} />
          </div>
        </section>
        <section className="space-y-5">
          <div className="rounded-[1.75rem] border border-ink/10 bg-white/55 p-6 md:p-8">
            <h3 className="font-display text-2xl tracking-tight">Status</h3>
            <div className="mt-5">
              <OrderTimeline order={order} />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={reorder} icon={<RotateCcw aria-hidden="true" className="size-4" />}>
              Reorder
            </Button>
            <LinkButton to="/menu" variant="outline">
              Browse the menu
            </LinkButton>
          </div>
          <p className="text-xs leading-5 text-moss">{MESSAGES.orderPlaced}</p>
        </section>
      </div>
    </div>
  );
}
