import { useMemo, useState } from 'react';
import { ClipboardList, Search } from 'lucide-react';
import type { Order, OrderStatus } from '@/data/schema';
import { ORDER_STATUSES } from '@/data/schema';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input, Select } from '@/components/ui/Field';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatDateTime } from '@/lib/hours';
import { formatMoney } from '@/lib/money';
import { statusLabel } from '@/lib/orders';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAccountStore } from '@/store/account';
import { OrderReceipt } from '@/features/orders/OrderReceipt';
import { OrderTimeline } from '@/features/orders/OrderTimeline';
import { OrderStatusControls } from '@/features/orders/OrderStatusControls';

type StatusFilter = 'all' | OrderStatus;

export function AdminOrdersPage() {
  usePageMeta('Orders', 'Manage incoming orders and their status.', { noindex: true });
  const orders = useAccountStore((state) => state.orders);
  const [status, setStatus] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const sorted = useMemo(
    () => [...orders].sort((a, b) => b.placedAt.localeCompare(a.placedAt)),
    [orders],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return sorted.filter((order) => {
      if (status !== 'all' && order.status !== status) return false;
      if (!needle) return true;
      return (
        order.number.toLowerCase().includes(needle) ||
        order.customer.name.toLowerCase().includes(needle) ||
        order.customer.email.toLowerCase().includes(needle)
      );
    });
  }, [sorted, status, query]);

  const selected = sorted.find((order) => order.id === selectedId) ?? null;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[.18em] text-moss">Service</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">Orders</h1>
        <p className="mt-2 max-w-xl text-sm text-moss">
          Orders placed in this tab appear here instantly. Manual status changes pause the demo
          auto-progress timer.
        </p>
      </div>

      <div className="grid gap-3 rounded-2xl border border-ink/10 bg-white/70 p-4 sm:grid-cols-[1fr_12rem]">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-moss"
          />
          <label htmlFor="order-search" className="sr-only">
            Search orders
          </label>
          <Input
            id="order-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by number, name, or email…"
            className="pl-10"
          />
        </div>
        <div>
          <label htmlFor="order-status" className="sr-only">
            Filter by status
          </label>
          <Select
            id="order-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as StatusFilter)}
          >
            <option value="all">All statuses</option>
            {ORDER_STATUSES.map((entry) => (
              <option key={entry} value={entry}>
                {statusLabel(entry, 'delivery')}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <p className="text-xs text-moss" role="status">
        Showing {filtered.length} of {sorted.length} orders.
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ClipboardList aria-hidden="true" className="size-6" />}
          title={orders.length === 0 ? 'No orders yet' : 'No matching orders'}
          message={
            orders.length === 0
              ? 'Orders placed in this tab appear here. Place a test order from the public menu to see it.'
              : 'Try a different search or status filter.'
          }
          action={
            orders.length === 0 ? (
              <Button
                variant="outline"
                onClick={() => window.open('/menu', '_blank', 'noopener')}
              >
                Open the menu
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white/70">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <caption className="sr-only">Orders, newest first</caption>
            <thead>
              <tr className="border-b border-ink/10 text-[10px] uppercase tracking-[.14em] text-moss">
                <th scope="col" className="px-4 py-3 font-bold">Order</th>
                <th scope="col" className="px-4 py-3 font-bold">Customer</th>
                <th scope="col" className="px-4 py-3 font-bold">Type</th>
                <th scope="col" className="px-4 py-3 font-bold">Placed</th>
                <th scope="col" className="px-4 py-3 font-bold">Status</th>
                <th scope="col" className="px-4 py-3 text-right font-bold">Total</th>
                <th scope="col" className="px-4 py-3 text-right font-bold">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {filtered.map((order) => (
                <tr key={order.id} className="align-middle">
                  <td className="px-4 py-3">
                    <span className="font-semibold">{order.number}</span>
                    {order.id.startsWith('order-seed-') ? (
                      <span className="ml-2 rounded-full bg-ink/5 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[.1em] text-moss">
                        Sample
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <span className="block">{order.customer.name}</span>
                    <span className="text-xs text-moss">{order.customer.email}</span>
                  </td>
                  <td className="px-4 py-3 capitalize text-moss">{order.fulfillment}</td>
                  <td className="px-4 py-3 text-moss">{formatDateTime(order.placedAt)}</td>
                  <td className="px-4 py-3">
                    <StatusPill status={order.status} fulfillment={order.fulfillment} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatMoney(order.totals.totalCents)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedId(order.id)}
                      className="rounded-full border border-ink/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.12em] transition hover:border-ink/40"
                    >
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog
        open={selected !== null}
        onClose={() => setSelectedId(null)}
        title={selected ? `Order ${selected.number}` : 'Order'}
        description={
          selected
            ? `${selected.customer.name} · ${formatDateTime(selected.placedAt)}`
            : undefined
        }
        size="lg"
      >
        {selected ? <OrderDetail order={selected} /> : null}
      </Dialog>
    </div>
  );
}

function OrderDetail({ order }: { order: Order }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusPill status={order.status} fulfillment={order.fulfillment} />
        <p className="text-sm">
          <span className="text-moss">Total </span>
          <strong className="font-bold">{formatMoney(order.totals.totalCents)}</strong>
        </p>
      </div>

      <OrderStatusControls order={order} />

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-ink/10 bg-white/60 p-4">
          <h3 className="text-[10px] font-bold uppercase tracking-[.16em] text-moss">Timeline</h3>
          <div className="mt-4">
            <OrderTimeline order={order} />
          </div>
        </section>
        <section className="rounded-2xl border border-ink/10 bg-white/60 p-4">
          <h3 className="text-[10px] font-bold uppercase tracking-[.16em] text-moss">Receipt</h3>
          <div className="mt-4">
            <OrderReceipt order={order} />
          </div>
        </section>
      </div>
    </div>
  );
}
