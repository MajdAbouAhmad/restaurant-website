import type {
  CartLine,
  Cents,
  DeliveryConfig,
  Fulfillment,
  MenuItem,
  OrderLine,
  OrderTotals,
} from '@/data/schema';

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Format integer cents for display. Never use this for arithmetic. */
export function formatMoney(cents: Cents): string {
  return usd.format(cents / 100);
}

/** Compact price used in cards ($38 rather than $38.00 when whole dollars). */
export function formatPrice(cents: Cents): string {
  return cents % 100 === 0 ? `$${cents / 100}` : formatMoney(cents);
}

/** Parse a human price ("$1,234.50") into integer cents, or null when invalid. */
export function parsePriceToCents(value: string): number | null {
  const cleaned = value.trim().replace(/^\$/, '').replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const cents = Math.round(Number.parseFloat(cleaned) * 100);
  if (!Number.isFinite(cents) || cents <= 0) return null;
  return cents;
}

export function lineTotal(line: Pick<CartLine, 'qty'>, unitPriceCents: Cents): Cents {
  return line.qty * unitPriceCents;
}

export function subtotalOf(lines: CartLine[], items: MenuItem[]): Cents {
  const byId = new Map(items.map((item) => [item.id, item]));
  return lines.reduce((sum, line) => {
    const item = byId.get(line.itemId);
    return item ? sum + item.priceCents * line.qty : sum;
  }, 0);
}

export interface TotalsInput {
  lines: CartLine[];
  items: MenuItem[];
  fulfillment: Fulfillment;
  delivery: DeliveryConfig;
  tipCents?: number;
}

export interface TotalsResult extends OrderTotals {
  minimumMet: boolean;
}

/**
 * Single source of truth for order math.
 *
 * - integer cents only
 * - the delivery fee disappears at (or above) the free-delivery threshold
 * - tax is rounded once and never applied to the tip
 * - the minimum order applies to delivery only
 */
export function computeTotals({
  lines,
  items,
  fulfillment,
  delivery,
  tipCents = 0,
}: TotalsInput): TotalsResult {
  const subtotalCents = subtotalOf(lines, items);
  const deliveryFeeCents =
    fulfillment === 'pickup'
      ? 0
      : subtotalCents >= delivery.freeOverCents
        ? 0
        : delivery.feeCents;
  const taxCents = Math.round((subtotalCents * delivery.taxRateBps) / 10_000);
  const safeTip = Math.max(0, Math.min(10_000, Math.round(tipCents)));
  const totalCents = subtotalCents + deliveryFeeCents + taxCents + safeTip;
  const minimumMet =
    fulfillment === 'pickup' || subtotalCents >= delivery.minOrderCents;

  return {
    subtotalCents,
    deliveryFeeCents,
    taxCents,
    tipCents: safeTip,
    totalCents,
    minimumMet,
  };
}

/** Freeze names and prices at placement so later CMS edits cannot rewrite history. */
export function snapshotLines(lines: CartLine[], items: MenuItem[]): OrderLine[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  return lines.flatMap((line) => {
    const item = byId.get(line.itemId);
    if (!item) return [];
    return [
      {
        itemId: item.id,
        name: item.name,
        unitPriceCents: item.priceCents,
        qty: line.qty,
      },
    ];
  });
}

export function percentTip(subtotalCents: Cents, percent: number): Cents {
  return Math.round((subtotalCents * percent) / 100);
}
