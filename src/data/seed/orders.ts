import type {
  CartLine,
  MenuItem,
  Order,
  OrderStatus,
  PostalAddress,
  SiteContent,
} from '@/data/schema';
import { computeTotals, percentTip, snapshotLines } from '@/lib/money';

interface SeedOrderInput {
  id: string;
  suffix: string;
  minutesAgo: number;
  fulfillment: Order['fulfillment'];
  status: OrderStatus;
  lines: CartLine[];
  tipCents: number;
  paymentMethod: Order['paymentMethod'];
  customer: Order['customer'];
  userId?: string;
  address?: PostalAddress;
  note?: string;
  manual?: boolean;
}

function orderNumber(dateIso: string, suffix: string): string {
  const date = new Date(dateIso);
  const yy = String(date.getUTCFullYear()).slice(2);
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  return `OMB-${yy}${mm}${dd}-${suffix}`;
}

function buildHistory(
  status: OrderStatus,
  placedAt: string,
  manual: boolean,
): Order['statusHistory'] {
  const base = new Date(placedAt).getTime();
  const steps: Array<{ status: OrderStatus; minutes: number }> = [
    { status: 'received', minutes: 0 },
  ];

  if (status === 'preparing') {
    steps.push({ status: 'preparing', minutes: 1 });
  } else if (status === 'ready') {
    steps.push({ status: 'preparing', minutes: 1 }, { status: 'ready', minutes: 12 });
  } else if (status === 'out-for-delivery') {
    steps.push(
      { status: 'preparing', minutes: 1 },
      { status: 'out-for-delivery', minutes: 4 },
    );
  } else if (status === 'delivered') {
    steps.push(
      { status: 'preparing', minutes: 1 },
      { status: 'out-for-delivery', minutes: 4 },
      { status: 'delivered', minutes: 35 },
    );
  } else if (status === 'cancelled') {
    steps.push({ status: 'cancelled', minutes: 2 });
  }

  return steps.map((step, index) => ({
    status: step.status,
    at: new Date(base + step.minutes * 60_000).toISOString(),
    by: manual && index === steps.length - 1 ? 'owner' : 'system',
  }));
}

export function createSeedOrders(
  nowIso: string,
  items: MenuItem[],
  site: SiteContent,
): Order[] {
  const now = new Date(nowIso).getTime();

  const inputs: SeedOrderInput[] = [
    {
      id: 'order-seed-delivered',
      suffix: 'A1B2',
      minutesAgo: 24 * 60,
      fulfillment: 'delivery',
      status: 'delivered',
      lines: [
        { itemId: 'item-ribeye', qty: 1 },
        { itemId: 'item-gnocchi', qty: 1 },
      ],
      tipCents: percentTip(6400, 15),
      paymentMethod: 'demo-card',
      customer: {
        name: 'Jordan Lee',
        email: 'demo@onemorebite.com',
        phone: '503-555-0188',
      },
      userId: 'user-demo',
      address: {
        line1: '418 SE Ash Street',
        city: 'Portland',
        state: 'OR',
        zip: '97214',
      },
      note: 'Leave at the door, please.',
    },
    {
      id: 'order-seed-preparing',
      suffix: 'C3D4',
      minutesAgo: 20,
      fulfillment: 'pickup',
      status: 'preparing',
      lines: [{ itemId: 'item-cacio', qty: 1 }],
      tipCents: 400,
      paymentMethod: 'cash',
      customer: {
        name: 'Priya Nair',
        email: 'priya.nair@example.com',
        phone: '503-555-0121',
      },
      manual: true,
    },
    {
      id: 'order-seed-ontheway',
      suffix: 'E5F6',
      minutesAgo: 35,
      fulfillment: 'delivery',
      status: 'out-for-delivery',
      lines: [
        { itemId: 'item-salmon', qty: 1 },
        { itemId: 'item-pappardelle', qty: 1 },
      ],
      tipCents: 600,
      paymentMethod: 'demo-card',
      customer: {
        name: 'Marcus Bell',
        email: 'marcus.bell@example.com',
        phone: '503-555-0133',
      },
      address: {
        line1: '2225 NE Broadway',
        city: 'Portland',
        state: 'OR',
        zip: '97232',
      },
      note: 'Call when you arrive.',
      manual: true,
    },
  ];

  return inputs.map((input) => {
    const placedAt = new Date(now - input.minutesAgo * 60_000).toISOString();
    const totals = computeTotals({
      lines: input.lines,
      items,
      fulfillment: input.fulfillment,
      delivery: site.delivery,
      tipCents: input.tipCents,
    });

    return {
      id: input.id,
      number: orderNumber(placedAt, input.suffix),
      userId: input.userId,
      customer: input.customer,
      fulfillment: input.fulfillment,
      locationId: 'loc-alder',
      address: input.address,
      slot: { type: 'asap' },
      lines: snapshotLines(input.lines, items),
      totals: {
        subtotalCents: totals.subtotalCents,
        deliveryFeeCents: totals.deliveryFeeCents,
        taxCents: totals.taxCents,
        tipCents: totals.tipCents,
        totalCents: totals.totalCents,
      },
      status: input.status,
      statusHistory: buildHistory(input.status, placedAt, Boolean(input.manual)),
      placedAt,
      note: input.note,
      paymentMethod: input.paymentMethod,
    };
  });
}
