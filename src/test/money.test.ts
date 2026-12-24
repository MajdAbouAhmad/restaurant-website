import { describe, expect, it } from 'vitest';
import type { CartLine, DeliveryConfig, MenuItem } from '@/data/schema';
import {
  computeTotals,
  formatMoney,
  formatPrice,
  parsePriceToCents,
  percentTip,
  snapshotLines,
} from '@/lib/money';

const delivery: DeliveryConfig = {
  feeCents: 499,
  freeOverCents: 6000,
  minOrderCents: 2500,
  taxRateBps: 0,
  prepMinutes: 15,
  deliveryMinutes: 30,
  radiusZips: ['97205'],
  enforceHours: false,
};

const item = (id: string, priceCents: number): MenuItem => ({
  id,
  slug: id,
  name: id,
  description: 'A test dish',
  priceCents,
  categoryId: 'cat',
  image: null,
  diet: [],
  allergens: [],
  ageRestricted: false,
  available: true,
  featured: false,
  sort: 0,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

describe('money', () => {
  it('parses human prices to integer cents', () => {
    expect(parsePriceToCents('$1,234.50')).toBe(123450);
    expect(parsePriceToCents('38')).toBe(3800);
    expect(parsePriceToCents('38.9')).toBe(3890);
    expect(parsePriceToCents('0')).toBeNull();
    expect(parsePriceToCents('38.999')).toBeNull();
    expect(parsePriceToCents('-4')).toBeNull();
    expect(parsePriceToCents('free')).toBeNull();
  });

  it('formats money and compact prices', () => {
    expect(formatMoney(123450)).toBe('$1,234.50');
    expect(formatPrice(3800)).toBe('$38');
    expect(formatPrice(3850)).toBe('$38.50');
  });

  it('applies the delivery fee below the free threshold', () => {
    const lines: CartLine[] = [{ itemId: 'a', qty: 1 }];
    const totals = computeTotals({
      lines,
      items: [item('a', 2500)],
      fulfillment: 'delivery',
      delivery,
    });
    expect(totals.subtotalCents).toBe(2500);
    expect(totals.deliveryFeeCents).toBe(499);
    expect(totals.totalCents).toBe(2999);
    expect(totals.minimumMet).toBe(true);
  });

  it('drops the delivery fee at the free-over threshold', () => {
    const totals = computeTotals({
      lines: [{ itemId: 'a', qty: 2 }],
      items: [item('a', 3000)],
      fulfillment: 'delivery',
      delivery,
    });
    expect(totals.deliveryFeeCents).toBe(0);
    expect(totals.totalCents).toBe(6000);
  });

  it('never charges a fee or minimum on pickup', () => {
    const totals = computeTotals({
      lines: [{ itemId: 'a', qty: 1 }],
      items: [item('a', 500)],
      fulfillment: 'pickup',
      delivery,
    });
    expect(totals.deliveryFeeCents).toBe(0);
    expect(totals.minimumMet).toBe(true);
  });

  it('rounds tax once and clamps the tip', () => {
    const totals = computeTotals({
      lines: [{ itemId: 'a', qty: 1 }],
      items: [item('a', 3333)],
      fulfillment: 'pickup',
      delivery: { ...delivery, taxRateBps: 875 },
      tipCents: 99_999,
    });
    expect(totals.taxCents).toBe(292);
    expect(totals.tipCents).toBe(10_000);
    expect(totals.totalCents).toBe(3333 + 292 + 10_000);
  });

  it('computes percentage tips from the subtotal', () => {
    expect(percentTip(5000, 15)).toBe(750);
    expect(percentTip(3333, 18)).toBe(600);
  });

  it('snapshots line names and prices', () => {
    const lines: CartLine[] = [
      { itemId: 'a', qty: 2 },
      { itemId: 'missing', qty: 1 },
    ];
    expect(snapshotLines(lines, [item('a', 1800)])).toEqual([
      { itemId: 'a', name: 'a', unitPriceCents: 1800, qty: 2 },
    ]);
  });
});
