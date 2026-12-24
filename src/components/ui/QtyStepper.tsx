import { Minus, Plus } from 'lucide-react';
import { MAX_CART_QTY } from '@/data/schema';
import { cn } from '@/lib/cn';

interface QtyStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label: string;
  compact?: boolean;
}

export function QtyStepper({
  value,
  onChange,
  min = 1,
  max = MAX_CART_QTY,
  label,
  compact = false,
}: QtyStepperProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border border-ink/15 bg-white/70',
        compact ? 'h-9' : 'h-11',
      )}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        className="grid size-full place-items-center rounded-l-full px-3 text-ink transition hover:bg-ink/5 disabled:opacity-35"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Decrease ${label.toLowerCase()}`}
      >
        <Minus aria-hidden="true" className="size-3.5" />
      </button>
      <span
        className={cn('min-w-8 text-center text-sm font-bold tabular-nums', compact && 'min-w-6')}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        className="grid size-full place-items-center rounded-r-full px-3 text-ink transition hover:bg-ink/5 disabled:opacity-35"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Increase ${label.toLowerCase()}`}
      >
        <Plus aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  );
}
