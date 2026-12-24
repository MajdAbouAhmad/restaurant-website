import type { Fulfillment, Order, OrderStatus } from '@/data/schema';

export const STATUS_LABELS: Record<OrderStatus, string> = {
  received: 'Order received',
  preparing: 'In the kitchen',
  ready: 'Ready',
  'out-for-delivery': 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export function statusLabel(status: OrderStatus, fulfillment: Fulfillment): string {
  if (status === 'ready') return 'Ready for pickup';
  if (status === 'out-for-delivery') return 'On the way';
  if (status === 'delivered') return fulfillment === 'pickup' ? 'Picked up' : 'Delivered';
  return STATUS_LABELS[status];
}

export function statusSequence(fulfillment: Fulfillment): OrderStatus[] {
  return fulfillment === 'pickup'
    ? ['received', 'preparing', 'ready', 'delivered']
    : ['received', 'preparing', 'out-for-delivery', 'delivered'];
}

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  received: ['preparing', 'cancelled'],
  preparing: ['ready', 'out-for-delivery', 'cancelled'],
  ready: ['delivered', 'cancelled'],
  'out-for-delivery': ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

export function canTransition(
  from: OrderStatus,
  to: OrderStatus,
  fulfillment: Fulfillment,
): boolean {
  if (!TRANSITIONS[from].includes(to)) return false;
  if (fulfillment === 'pickup' && to === 'out-for-delivery') return false;
  if (fulfillment === 'delivery' && to === 'ready') return false;
  return true;
}

export function allowedNextStatuses(order: Order): OrderStatus[] {
  return TRANSITIONS[order.status].filter((status) =>
    canTransition(order.status, status, order.fulfillment),
  );
}

/** True when the most recent status was set by a human, pausing the demo ticker. */
export function isManuallyManaged(order: Order): boolean {
  const last = order.statusHistory[order.statusHistory.length - 1];
  return last?.by === 'owner' || last?.by === 'customer';
}

export function applyStatus(
  order: Order,
  status: OrderStatus,
  by: 'owner' | 'customer' | 'system',
  at: string = new Date().toISOString(),
): Order {
  if (order.status === status) return order;
  if (!canTransition(order.status, status, order.fulfillment)) return order;
  return {
    ...order,
    status,
    statusHistory: [...order.statusHistory, { status, at, by }],
  };
}

/**
 * Derive the demo status from elapsed time. Returns a new order only when a
 * status actually changes; human-managed and terminal orders are left alone.
 */
export function autoProgressOrder(order: Order, now: Date = new Date()): Order | null {
  if (order.status === 'delivered' || order.status === 'cancelled') return null;
  if (isManuallyManaged(order)) return null;

  const placed = new Date(order.placedAt).getTime();
  const elapsedSeconds = (now.getTime() - placed) / 1000;
  const middle: OrderStatus = order.fulfillment === 'pickup' ? 'ready' : 'out-for-delivery';
  const schedule: Array<{ status: OrderStatus; at: number }> = [
    { status: 'received', at: 0 },
    { status: 'preparing', at: 60 },
    { status: middle, at: 240 },
    { status: 'delivered', at: 600 },
  ];

  const reached = schedule.filter((step) => elapsedSeconds >= step.at);
  if (reached.length === 0) return null;

  const present = new Set(order.statusHistory.map((entry) => entry.status));
  const additions = reached.filter((step) => !present.has(step.status));
  if (additions.length === 0) return null;

  const history = [...order.statusHistory];
  for (const step of additions) {
    history.push({
      status: step.status,
      at: new Date(placed + step.at * 1000).toISOString(),
      by: 'system',
    });
  }

  return {
    ...order,
    status: additions[additions.length - 1].status,
    statusHistory: history,
  };
}

export interface TimelineStep {
  status: OrderStatus;
  label: string;
  at: string | null;
  done: boolean;
  current: boolean;
}

export function timeline(order: Order): TimelineStep[] {
  return statusSequence(order.fulfillment).map((status) => {
    const entry = order.statusHistory.find((item) => item.status === status);
    return {
      status,
      label: statusLabel(status, order.fulfillment),
      at: entry?.at ?? null,
      done: Boolean(entry),
      current: order.status === status,
    };
  });
}

export function statusIndex(status: OrderStatus, fulfillment: Fulfillment): number {
  return statusSequence(fulfillment).indexOf(status);
}

export function isTerminal(status: OrderStatus): boolean {
  return status === 'delivered' || status === 'cancelled';
}
