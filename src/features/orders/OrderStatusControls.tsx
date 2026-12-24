import { useState } from 'react';
import { ArrowRight, CircleSlash } from 'lucide-react';
import type { Order, OrderStatus } from '@/data/schema';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { allowedNextStatuses, statusLabel } from '@/lib/orders';
import { useAccountStore } from '@/store/account';
import { useUIStore } from '@/store/ui';

export function OrderStatusControls({ order }: { order: Order }) {
  const setOrderStatus = useAccountStore((state) => state.setOrderStatus);
  const pushToast = useUIStore((state) => state.pushToast);
  const [cancelOpen, setCancelOpen] = useState(false);
  const nextStatuses = allowedNextStatuses(order).filter(
    (status) => status !== 'cancelled',
  );
  const canCancel = allowedNextStatuses(order).includes('cancelled');

  const advance = (status: OrderStatus) => {
    const next = setOrderStatus(order.id, status, 'owner');
    if (next) {
      pushToast({
        tone: 'success',
        message: `Order ${order.number} moved to “${statusLabel(status, order.fulfillment)}”.`,
      });
    }
  };

  if (nextStatuses.length === 0 && !canCancel) {
    return (
      <p className="text-xs text-moss">
        This order is closed. No further status changes are available.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {nextStatuses.map((status) => (
        <Button key={status} size="sm" onClick={() => advance(status)}>
          {statusLabel(status, order.fulfillment)}
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Button>
      ))}
      {canCancel ? (
        <Button
          size="sm"
          variant="outline"
          onClick={() => setCancelOpen(true)}
          icon={<CircleSlash aria-hidden="true" className="size-3.5" />}
        >
          Cancel
        </Button>
      ) : null}

      <ConfirmDialog
        open={cancelOpen}
        title="Cancel this order?"
        message={`Order ${order.number} will be marked cancelled. In a real system this would trigger a refund; this demo only changes the status.`}
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        onCancel={() => setCancelOpen(false)}
        onConfirm={() => {
          const next = setOrderStatus(order.id, 'cancelled', 'owner');
          setCancelOpen(false);
          if (next) {
            pushToast({ tone: 'info', message: `Order ${order.number} cancelled.` });
          }
        }}
      />
    </div>
  );
}
