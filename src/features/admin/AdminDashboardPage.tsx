import { useMemo } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  ChefHat,
  ClipboardList,
  Flame,
  Image as ImageIcon,
  Plus,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import { SESSION_BUDGET_BYTES } from '@/data/schema';
import { formatDateKey, formatDateTime, todayKey } from '@/lib/hours';
import { formatBytes } from '@/lib/images';
import { formatMoney } from '@/lib/money';
import { storageUsage } from '@/lib/storage/session';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAccountStore } from '@/store/account';
import { useCatalogStore } from '@/store/catalog';
import { useImagesStore } from '@/store/images';
import { StatusPill } from '@/components/ui/StatusPill';
import { LinkButton } from '@/components/ui/LinkButton';

export function AdminDashboardPage() {
  usePageMeta('Owner dashboard', 'One More Bite owner dashboard.', { noindex: true });
  const items = useCatalogStore((state) => state.items);
  const orders = useAccountStore((state) => state.orders);
  const images = useImagesStore((state) => state.images);
  const used = storageUsage();
  const today = todayKey();

  const stats = useMemo(() => {
    const todays = orders.filter((order) => formatDateKey(new Date(order.placedAt)) === today);
    const revenue = todays
      .filter((order) => order.status !== 'cancelled')
      .reduce((sum, order) => sum + order.totals.totalCents, 0);
    return {
      total: items.length,
      available: items.filter((item) => item.available).length,
      featured: items.filter((item) => item.featured).length,
      ordersToday: todays.length,
      revenue,
    };
  }, [items, orders, today]);

  const recent = orders.slice(0, 5);
  const percent = Math.min(100, Math.round((used / SESSION_BUDGET_BYTES) * 100));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-moss">Overview</p>
          <h1 className="mt-2 font-display text-4xl tracking-tight">Tonight’s service</h1>
          <p className="mt-2 max-w-xl text-sm text-moss">
            Everything here is live from this tab’s demo data. Orders marked “Sample” came with
            the seed.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LinkButton to="/admin/menu/new" size="sm" icon={<Plus aria-hidden="true" className="size-3.5" />}>
            Add dish
          </LinkButton>
          <LinkButton to="/admin/orders" variant="outline" size="sm">
            Orders
          </LinkButton>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: 'Dishes', value: String(stats.total), note: `${stats.available} available` },
          { label: 'Featured', value: String(stats.featured), note: 'in the rotation' },
          { label: 'Orders today', value: String(stats.ordersToday), note: 'all statuses' },
          {
            label: 'Revenue today',
            value: formatMoney(stats.revenue),
            note: 'excludes cancelled',
          },
          { label: 'Photos', value: String(Object.keys(images).length), note: 'uploaded' },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-ink/10 bg-white/70 p-5"
          >
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-moss">
              {card.label}
            </p>
            <p className="mt-3 font-display text-3xl tracking-tight">{card.value}</p>
            <p className="mt-1 text-xs text-moss">{card.note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
        <section className="rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl tracking-tight">Recent orders</h2>
            <Link
              to="/admin/orders"
              className="text-[10px] font-bold uppercase tracking-[.14em] text-olive underline underline-offset-4"
            >
              All orders
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="mt-6 text-sm text-moss">No orders yet. Place one from the public site.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <caption className="sr-only">Most recent orders</caption>
                <thead>
                  <tr className="text-[10px] uppercase tracking-[.14em] text-moss">
                    <th scope="col" className="py-2 font-bold">Order</th>
                    <th scope="col" className="py-2 font-bold">Customer</th>
                    <th scope="col" className="py-2 font-bold">Time</th>
                    <th scope="col" className="py-2 font-bold">Status</th>
                    <th scope="col" className="py-2 text-right font-bold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {recent.map((order) => (
                    <tr key={order.id}>
                      <td className="py-3">
                        <Link
                          to="/admin/orders"
                          className="font-semibold underline-offset-4 hover:underline"
                        >
                          {order.number}
                        </Link>
                        {order.id.startsWith('order-seed-') ? (
                          <span className="ml-2 rounded-full bg-ink/5 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[.1em] text-moss">
                            Sample
                          </span>
                        ) : null}
                      </td>
                      <td className="py-3 text-moss">{order.customer.name}</td>
                      <td className="py-3 text-moss">{formatDateTime(order.placedAt)}</td>
                      <td className="py-3">
                        <StatusPill status={order.status} fulfillment={order.fulfillment} />
                      </td>
                      <td className="py-3 text-right font-semibold">
                        {formatMoney(order.totals.totalCents)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
            <h2 className="font-display text-2xl tracking-tight">Quick actions</h2>
            <div className="mt-4 grid gap-2">
              {[
                { label: 'Add a dish', to: '/admin/menu/new', Icon: Plus },
                { label: 'Edit bite of the day', to: '/admin/bite', Icon: Flame },
                { label: 'Edit site content', to: '/admin/content', Icon: ChefHat },
                { label: 'Manage categories', to: '/admin/categories', Icon: UtensilsCrossed },
                { label: 'Data & backups', to: '/admin/settings', Icon: ClipboardList },
              ].map(({ label, to, Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center justify-between rounded-xl border border-ink/10 px-4 py-3 text-sm font-semibold transition hover:border-ink/30 hover:bg-cream"
                >
                  <span className="flex items-center gap-2">
                    <Icon aria-hidden="true" className="size-4 text-olive" />
                    {label}
                  </span>
                  <ArrowRight aria-hidden="true" className="size-3.5 text-moss" />
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl tracking-tight">Storage</h2>
              <span className="text-[10px] font-bold uppercase tracking-[.14em] text-moss">
                {percent}%
              </span>
            </div>
            <div
              className="mt-4 h-2 overflow-hidden rounded-full bg-ink/10"
              role="progressbar"
              aria-label="Demo storage used"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={percent > 85 ? 'h-full bg-danger' : 'h-full bg-olive'}
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-moss">
              {formatBytes(used)} of {formatBytes(SESSION_BUDGET_BYTES)} used ·{' '}
              {Object.keys(images).length} uploaded photos
            </p>
            <Link
              to="/admin/settings"
              className="mt-4 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[.14em] text-olive underline underline-offset-4"
            >
              <ImageIcon aria-hidden="true" className="size-3.5" />
              Manage data
            </Link>
          </section>
        </div>
      </div>

      <p className="flex items-center gap-2 text-xs text-moss">
        <Star aria-hidden="true" className="size-3.5 text-olive" />
        Featured dishes rotate as the Bite of the Day when no override is set.
      </p>
    </div>
  );
}
