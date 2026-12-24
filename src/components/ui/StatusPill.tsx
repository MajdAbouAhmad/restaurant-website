import type { Fulfillment, OrderStatus } from '@/data/schema';
import { cn } from '@/lib/cn';
import { statusLabel } from '@/lib/orders';

const tones: Record<OrderStatus, string> = {
  received: 'bg-lime/70 text-ink',
  preparing: 'bg-warning/15 text-warning',
  ready: 'bg-success/15 text-success',
  'out-for-delivery': 'bg-olive/15 text-olive',
  delivered: 'bg-success/15 text-success',
  cancelled: 'bg-danger/10 text-danger',
};

export function StatusPill({
  status,
  fulfillment,
  className,
}: {
  status: OrderStatus;
  fulfillment: Fulfillment;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.12em]',
        tones[status],
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {statusLabel(status, fulfillment)}
    </span>
  );
}
