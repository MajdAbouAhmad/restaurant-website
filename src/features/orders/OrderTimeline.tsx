import { Check } from 'lucide-react';
import type { Order } from '@/data/schema';
import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/hours';
import { timeline } from '@/lib/orders';

export function OrderTimeline({ order }: { order: Order }) {
  const steps = timeline(order);

  if (order.status === 'cancelled') {
    return (
      <div className="rounded-2xl border border-danger/20 bg-danger/5 p-5">
        <p className="text-[10px] font-bold uppercase tracking-[.18em] text-danger">
          Order cancelled
        </p>
        <p className="mt-2 text-sm leading-6 text-moss">
          This order was cancelled. Nothing was charged in this demo. Start a new order any
          time.
        </p>
      </div>
    );
  }

  return (
    <ol className="relative space-y-5" aria-label="Order status timeline">
      {steps.map((step, index) => (
        <li key={step.status} className="relative flex gap-4">
          {index < steps.length - 1 ? (
            <span
              aria-hidden="true"
              className={cn(
                'absolute left-[15px] top-8 h-[calc(100%+4px)] w-px',
                step.done ? 'bg-olive/50' : 'bg-ink/15',
              )}
            />
          ) : null}
          <span
            className={cn(
              'relative z-10 grid size-8 shrink-0 place-items-center rounded-full border text-[10px] font-bold',
              step.done
                ? 'border-olive bg-olive text-white'
                : step.current
                  ? 'border-olive bg-white text-olive'
                  : 'border-ink/20 bg-white text-moss',
            )}
          >
            {step.done ? (
              <Check aria-hidden="true" className="size-4" />
            ) : (
              <span aria-hidden="true">{index + 1}</span>
            )}
          </span>
          <div className="min-w-0 pt-0.5">
            <p
              className={cn(
                'text-sm font-semibold',
                step.current ? 'text-ink' : step.done ? 'text-ink/80' : 'text-moss',
              )}
            >
              {step.label}
              {step.current ? (
                <span className="ml-2 rounded-full bg-lime/60 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[.12em] text-ink">
                  Now
                </span>
              ) : null}
            </p>
            <p className="mt-1 text-xs text-moss">
              {step.at ? formatDateTime(step.at) : 'Waiting'}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
