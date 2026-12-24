import { describe, expect, it } from 'vitest';
import type { Order, OrderStatus } from '@/data/schema';
import { formatDateKey } from '@/lib/hours';
import { makeOrderNumber } from '@/lib/id';
import {
  allowedNextStatuses,
  applyStatus,
  autoProgressOrder,
  isManuallyManaged,
  statusLabel,
  timeline,
} from '@/lib/orders';

function order(overrides: Partial<Order> = {}): Order {
  const placedAt = new Date('2026-06-10T19:00:00.000Z').toISOString();
  return {
    id: 'order-test',
    number: 'OMB-260610-TEST',
    customer: { name: 'Test', email: 'test@example.com', phone: '5035550100' },
    fulfillment: 'delivery',
    locationId: 'loc-alder',
    address: { line1: '1 Test St', city: 'Portland', state: 'OR', zip: '97205' },
    slot: { type: 'asap' },
    lines: [{ itemId: 'item', name: 'Dish', unitPriceCents: 2000, qty: 1 }],
    totals: {
      subtotalCents: 2000,
      deliveryFeeCents: 499,
      taxCents: 0,
      tipCents: 0,
      totalCents: 2499,
    },
    status: 'received',
    statusHistory: [{ status: 'received', at: placedAt, by: 'system' }],
    placedAt,
    paymentMethod: 'cash',
    ...overrides,
  };
}

describe('orders', () => {
  it('allows only valid delivery transitions', () => {
    expect(allowedNextStatuses(order())).toEqual(['preparing', 'cancelled']);
    expect(allowedNextStatuses(order({ status: 'preparing' }))).toEqual([
      'out-for-delivery',
      'cancelled',
    ]);
    expect(allowedNextStatuses(order({ status: 'ready' }))).toEqual([
      'delivered',
      'cancelled',
    ]);
    expect(
      allowedNextStatuses(order({ fulfillment: 'pickup', status: 'preparing' })),
    ).toEqual(['ready', 'cancelled']);
  });

  it('applies a status with a history entry', () => {
    const next = applyStatus(order(), 'preparing', 'owner', '2026-06-10T19:05:00.000Z');
    expect(next.status).toBe('preparing');
    expect(next.statusHistory.at(-1)).toEqual({
      status: 'preparing',
      at: '2026-06-10T19:05:00.000Z',
      by: 'owner',
    });
    expect(isManuallyManaged(next)).toBe(true);
  });

  it('rejects invalid transitions', () => {
    const original = order();
    expect(applyStatus(original, 'delivered', 'owner')).toBe(original);
  });

  it('auto-progresses only unmanaged orders', () => {
    const placed = new Date('2026-06-10T19:00:00.000Z');
    const at = (seconds: number) => new Date(placed.getTime() + seconds * 1000);
    expect(autoProgressOrder(order(), at(30))).toBeNull();
    expect(autoProgressOrder(order(), at(61))?.status).toBe('preparing');
    expect(autoProgressOrder(order(), at(241))?.status).toBe('out-for-delivery');
    expect(autoProgressOrder(order(), at(601))?.status).toBe('delivered');

    const manual = applyStatus(order(), 'preparing', 'owner');
    expect(autoProgressOrder(manual, at(601))).toBeNull();
  });

  it('builds a pickup-aware timeline', () => {
    const pickup = order({ fulfillment: 'pickup' });
    const steps = timeline(pickup);
    expect(steps.map((step) => step.status)).toEqual([
      'received',
      'preparing',
      'ready',
      'delivered',
    ]);
    expect(steps[0].done).toBe(true);
    expect(steps[0].current).toBe(true);
    expect(steps[3].label).toBe('Picked up');
  });

  it('labels statuses for each fulfillment', () => {
    expect(statusLabel('ready', 'pickup')).toBe('Ready for pickup');
    expect(statusLabel('delivered', 'delivery')).toBe('Delivered');
    expect(statusLabel('delivered', 'pickup')).toBe('Picked up');
  });

  it('treats terminal statuses as terminal', () => {
    const delivered: OrderStatus = 'delivered';
    expect(allowedNextStatuses(order({ status: delivered }))).toEqual([]);
  });

  it('stamps order numbers with the restaurant-local date', () => {
    // 02:30 UTC on June 10 is still June 9 in Portland.
    const date = new Date('2026-06-10T02:30:00.000Z');
    const stamp = formatDateKey(date).slice(2).replace(/-/g, '');
    const number = makeOrderNumber(date);
    expect(number).toMatch(/^OMB-\d{6}-[a-z0-9]{4}$/);
    expect(number.slice(4, 10)).toBe(stamp);
  });

  it('retries on a collision', () => {
    const date = new Date('2026-06-10T19:00:00.000Z');
    const first = makeOrderNumber(date);
    const second = makeOrderNumber(date, [first]);
    expect(second).not.toBe(first);
    expect(second.slice(4, 10)).toBe(first.slice(4, 10));
  });
});
