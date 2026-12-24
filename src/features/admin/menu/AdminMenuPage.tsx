import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import type { Category, MenuItem } from '@/data/schema';
import { AssetImage } from '@/components/ui/AssetImage';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input, Select } from '@/components/ui/Field';
import { LinkButton } from '@/components/ui/LinkButton';
import { dietLabel } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';
import { formatMoney } from '@/lib/money';
import { MESSAGES } from '@/lib/messages';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useCatalogStore } from '@/store/catalog';
import { useCategories, useMenuItems } from '@/store/selectors';
import { useUIStore } from '@/store/ui';

type StatusFilter = 'all' | 'available' | 'sold-out' | 'featured';

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition',
        checked ? 'border-olive bg-olive' : 'border-ink/20 bg-ink/10',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'inline-block size-4 rounded-full bg-white shadow transition',
          checked ? 'translate-x-6' : 'translate-x-1',
        )}
      />
    </button>
  );
}

function CategoryLabel({ categories, id }: { categories: Category[]; id: string }) {
  const category = categories.find((entry) => entry.id === id);
  return <span>{category?.name ?? 'Uncategorised'}</span>;
}

export function AdminMenuPage() {
  usePageMeta('Menu manager', 'Add, edit, reorder, and retire dishes.', { noindex: true });
  const items = useMenuItems();
  const categories = useCategories();
  const upsertItem = useCatalogStore((state) => state.upsertItem);
  const removeItem = useCatalogStore((state) => state.removeItem);
  const restoreItem = useCatalogStore((state) => state.restoreItem);
  const duplicateItem = useCatalogStore((state) => state.duplicateItem);
  const moveItem = useCatalogStore((state) => state.moveItem);
  const pushToast = useUIStore((state) => state.pushToast);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [deleting, setDeleting] = useState<MenuItem | null>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== 'all' && item.categoryId !== category) return false;
      if (status === 'available' && !item.available) return false;
      if (status === 'sold-out' && item.available) return false;
      if (status === 'featured' && !item.featured) return false;
      if (!needle) return true;
      return (
        item.name.toLowerCase().includes(needle) ||
        item.description.toLowerCase().includes(needle)
      );
    });
  }, [items, query, category, status]);

  const siblingsFor = (item: MenuItem) =>
    items
      .filter((entry) => entry.categoryId === item.categoryId)
      .sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name));

  const toggleAvailable = (item: MenuItem) => {
    if (upsertItem({ ...item, available: !item.available })) {
      pushToast({
        tone: 'success',
        message: item.available ? `${item.name} marked sold out.` : `${item.name} is back on the menu.`,
      });
    }
  };

  const toggleFeatured = (item: MenuItem) => {
    if (upsertItem({ ...item, featured: !item.featured })) {
      pushToast({
        tone: 'success',
        message: item.featured
          ? `${item.name} removed from the rotation.`
          : `${item.name} added to the Bite of the Day rotation.`,
      });
    }
  };

  const move = (item: MenuItem, delta: -1 | 1) => {
    if (moveItem(item.id, delta)) {
      pushToast({ tone: 'info', message: `${item.name} moved ${delta === -1 ? 'up' : 'down'}.` });
    }
  };

  const duplicate = (item: MenuItem) => {
    const copy = duplicateItem(item.id);
    if (copy) pushToast({ tone: 'success', message: `${copy.name} created.` });
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const removed = removeItem(deleting.id);
    setDeleting(null);
    if (!removed) return;
    pushToast({
      tone: 'info',
      message: MESSAGES.deleted(removed.name),
      actionLabel: 'Undo',
      action: () => {
        if (restoreItem(removed)) {
          pushToast({ tone: 'success', message: MESSAGES.restored(removed.name) });
        }
      },
    });
  };

  const hasFilters = query.trim().length > 0 || category !== 'all' || status !== 'all';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-moss">Menu</p>
          <h1 className="mt-2 font-display text-4xl tracking-tight">Dishes</h1>
          <p className="mt-2 max-w-xl text-sm text-moss">
            Toggle availability, reorder the list, or open a dish to edit every detail. Changes
            appear on the public menu immediately.
          </p>
        </div>
        <LinkButton to="/admin/menu/new" icon={<Plus aria-hidden="true" className="size-3.5" />}>
          Add dish
        </LinkButton>
      </div>

      <div className="grid gap-3 rounded-2xl border border-ink/10 bg-white/70 p-4 sm:grid-cols-[1fr_11rem_11rem]">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-moss"
          />
          <label htmlFor="menu-search" className="sr-only">
            Search dishes
          </label>
          <Input
            id="menu-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search dishes…"
            className="pl-10"
          />
        </div>
        <div>
          <label htmlFor="menu-category" className="sr-only">
            Filter by category
          </label>
          <Select
            id="menu-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="menu-status" className="sr-only">
            Filter by status
          </label>
          <Select
            id="menu-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as StatusFilter)}
          >
            <option value="all">All statuses</option>
            <option value="available">Available</option>
            <option value="sold-out">Sold out</option>
            <option value="featured">Featured</option>
          </Select>
        </div>
      </div>

      <p className="text-xs text-moss" role="status">
        Showing {filtered.length} of {items.length} dishes
        {hasFilters ? ' (filtered)' : ''}.
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<UtensilsCrossed aria-hidden="true" className="size-6" />}
          title={items.length === 0 ? 'No dishes yet' : 'No dishes match'}
          message={
            items.length === 0
              ? 'Add your first dish and it will appear on the public menu right away.'
              : 'Try a different search or clear the filters.'
          }
          action={
            items.length === 0 ? (
              <LinkButton to="/admin/menu/new">Add your first dish</LinkButton>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                  setStatus('all');
                }}
              >
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-ink/10 bg-white/70 md:block">
            <table className="w-full min-w-[52rem] text-left text-sm">
              <caption className="sr-only">All dishes, with availability and actions</caption>
              <thead>
                <tr className="border-b border-ink/10 text-[10px] uppercase tracking-[.14em] text-moss">
                  <th scope="col" className="px-4 py-3 font-bold">Dish</th>
                  <th scope="col" className="px-4 py-3 font-bold">Category</th>
                  <th scope="col" className="px-4 py-3 font-bold">Price</th>
                  <th scope="col" className="px-4 py-3 font-bold">Diet</th>
                  <th scope="col" className="px-4 py-3 font-bold">Available</th>
                  <th scope="col" className="px-4 py-3 font-bold">Featured</th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {filtered.map((item) => {
                  const siblings = siblingsFor(item);
                  const index = siblings.findIndex((entry) => entry.id === item.id);
                  return (
                    <tr key={item.id} className="align-middle">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-cream">
                            <AssetImage asset={item.image} variant="thumb" />
                          </div>
                          <div className="min-w-0">
                            <Link
                              to={`/admin/menu/${item.id}`}
                              className="block truncate font-semibold hover:underline"
                            >
                              {item.name}
                            </Link>
                            <p className="mt-0.5 line-clamp-1 max-w-[18rem] text-xs text-moss">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-moss">
                        <CategoryLabel categories={categories} id={item.categoryId} />
                      </td>
                      <td className="px-4 py-3 font-semibold">{formatMoney(item.priceCents)}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {item.diet.length === 0 ? (
                            <span className="text-xs text-moss">—</span>
                          ) : (
                            item.diet.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-ink/5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[.1em] text-moss"
                              >
                                {dietLabel(tag)}
                              </span>
                            ))
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Switch
                          checked={item.available}
                          onChange={() => toggleAvailable(item)}
                          label={`${item.name} available`}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleFeatured(item)}
                          aria-pressed={item.featured}
                          aria-label={`Feature ${item.name} in the Bite of the Day rotation`}
                          className={cn(
                            'grid size-8 place-items-center rounded-full border transition',
                            item.featured
                              ? 'border-olive bg-lime text-ink'
                              : 'border-ink/15 text-moss hover:border-ink/35 hover:text-ink',
                          )}
                        >
                          <Star
                            aria-hidden="true"
                            className={cn('size-3.5', item.featured && 'fill-current')}
                          />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => move(item, -1)}
                            disabled={index <= 0}
                            aria-label={`Move ${item.name} up`}
                            className="grid size-8 place-items-center rounded-full text-moss transition hover:bg-ink/5 hover:text-ink disabled:pointer-events-none disabled:opacity-30"
                          >
                            <ArrowUp aria-hidden="true" className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => move(item, 1)}
                            disabled={index >= siblings.length - 1}
                            aria-label={`Move ${item.name} down`}
                            className="grid size-8 place-items-center rounded-full text-moss transition hover:bg-ink/5 hover:text-ink disabled:pointer-events-none disabled:opacity-30"
                          >
                            <ArrowDown aria-hidden="true" className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicate(item)}
                            aria-label={`Duplicate ${item.name}`}
                            className="grid size-8 place-items-center rounded-full text-moss transition hover:bg-ink/5 hover:text-ink"
                          >
                            <Copy aria-hidden="true" className="size-3.5" />
                          </button>
                          <Link
                            to={`/admin/menu/${item.id}`}
                            aria-label={`Edit ${item.name}`}
                            className="grid size-8 place-items-center rounded-full text-moss transition hover:bg-ink/5 hover:text-ink"
                          >
                            <Pencil aria-hidden="true" className="size-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleting(item)}
                            aria-label={`Delete ${item.name}`}
                            className="grid size-8 place-items-center rounded-full text-moss transition hover:bg-danger/10 hover:text-danger"
                          >
                            <Trash2 aria-hidden="true" className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <ul className="grid gap-3 md:hidden">
            {filtered.map((item) => {
              const siblings = siblingsFor(item);
              const index = siblings.findIndex((entry) => entry.id === item.id);
              return (
                <li
                  key={item.id}
                  className="rounded-2xl border border-ink/10 bg-white/70 p-4"
                >
                  <div className="flex gap-3">
                    <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-cream">
                      <AssetImage asset={item.image} variant="thumb" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/admin/menu/${item.id}`}
                        className="font-display text-xl leading-tight tracking-tight hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs text-moss">
                        <CategoryLabel categories={categories} id={item.categoryId} /> ·{' '}
                        {formatMoney(item.priceCents)}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <label className="flex items-center gap-2 text-xs font-semibold text-moss">
                          <Switch
                            checked={item.available}
                            onChange={() => toggleAvailable(item)}
                            label={`${item.name} available`}
                          />
                          {item.available ? 'Available' : 'Sold out'}
                        </label>
                        <button
                          type="button"
                          onClick={() => toggleFeatured(item)}
                          aria-pressed={item.featured}
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-[.1em]',
                            item.featured
                              ? 'border-olive bg-lime text-ink'
                              : 'border-ink/15 text-moss',
                          )}
                        >
                          <Star
                            aria-hidden="true"
                            className={cn('size-3', item.featured && 'fill-current')}
                          />
                          Featured
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-1 border-t border-ink/10 pt-3">
                    <button
                      type="button"
                      onClick={() => move(item, -1)}
                      disabled={index <= 0}
                      className="grid size-9 place-items-center rounded-full text-moss transition hover:bg-ink/5 disabled:opacity-30"
                      aria-label={`Move ${item.name} up`}
                    >
                      <ArrowUp aria-hidden="true" className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(item, 1)}
                      disabled={index >= siblings.length - 1}
                      className="grid size-9 place-items-center rounded-full text-moss transition hover:bg-ink/5 disabled:opacity-30"
                      aria-label={`Move ${item.name} down`}
                    >
                      <ArrowDown aria-hidden="true" className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicate(item)}
                      className="grid size-9 place-items-center rounded-full text-moss transition hover:bg-ink/5"
                      aria-label={`Duplicate ${item.name}`}
                    >
                      <Copy aria-hidden="true" className="size-4" />
                    </button>
                    <Link
                      to={`/admin/menu/${item.id}`}
                      className="ml-auto inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-ink underline underline-offset-4"
                    >
                      <Pencil aria-hidden="true" className="size-3.5" /> Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleting(item)}
                      className="grid size-9 place-items-center rounded-full text-moss transition hover:bg-danger/10 hover:text-danger"
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this dish?"
        message={
          deleting
            ? `${deleting.name} will disappear from the public menu immediately. You can undo for a few seconds afterward.`
            : ''
        }
        confirmLabel="Delete dish"
        onCancel={() => setDeleting(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
