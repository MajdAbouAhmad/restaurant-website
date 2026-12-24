import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { DietTag, MenuItem } from '@/data/schema';
import { DIET_TAGS } from '@/data/schema';
import { cn } from '@/lib/cn';
import { dietLabel } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { LinkButton } from '@/components/ui/LinkButton';
import { DishCard } from '@/features/menu/DishCard';
import { DishDialog } from '@/features/menu/DishDialog';
import { useAddToCart } from '@/features/cart/useAddToCart';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useCategories, useMenuItems } from '@/store/selectors';

function normalize(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function isDietTag(value: string): value is DietTag {
  return (DIET_TAGS as readonly string[]).includes(value);
}

export function MenuPage() {
  usePageMeta('Menu', 'Browse the seasonal One More Bite menu with prices, dietary tags, and allergens.');
  const items = useMenuItems();
  const categories = useCategories();
  const [params, setParams] = useSearchParams();
  const [selected, setSelected] = useState<MenuItem | null>(null);
  const addToCart = useAddToCart();

  const activeCategories = useMemo(
    () => categories.filter((category) => category.active),
    [categories],
  );
  const categoryParam = params.get('category') ?? 'all';
  const activeCategory = activeCategories.find((category) => category.slug === categoryParam);
  const query = params.get('q') ?? '';
  const diets = (params.get('diet') ?? '')
    .split(',')
    .filter((value): value is DietTag => isDietTag(value));
  const itemSlug = params.get('item');

  useEffect(() => {
    if (!itemSlug) return;
    const match = items.find((item) => item.slug === itemSlug);
    if (match) setSelected(match);
  }, [itemSlug, items]);

  const updateParams = (updates: Record<string, string | null>, replace = false) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(updates)) {
      if (!value) next.delete(key);
      else next.set(key, value);
    }
    setParams(next, { replace });
  };

  const openDetails = (item: MenuItem) => {
    setSelected(item);
    updateParams({ item: item.slug });
  };

  const closeDetails = () => {
    setSelected(null);
    if (params.has('item')) updateParams({ item: null }, true);
  };

  const toggleDiet = (tag: DietTag) => {
    const next = diets.includes(tag) ? diets.filter((entry) => entry !== tag) : [...diets, tag];
    updateParams({ diet: next.length > 0 ? next.join(',') : null }, true);
  };

  const clearFilters = () => {
    setParams(new URLSearchParams(), { replace: true });
  };

  const filtered = useMemo(() => {
    const needle = normalize(query.trim());
    return items.filter((item) => {
      if (activeCategory && item.categoryId !== activeCategory.id) return false;
      if (diets.length > 0 && !diets.every((tag) => item.diet.includes(tag))) return false;
      if (needle) {
        const category = categories.find((entry) => entry.id === item.categoryId);
        const haystack = normalize(
          `${item.name} ${item.description} ${category?.name ?? ''} ${item.diet.join(' ')}`,
        );
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [items, categories, activeCategory, diets, query]);

  const hasFilters = Boolean(query) || diets.length > 0 || Boolean(activeCategory);

  return (
    <>
      <PageHeader
        eyebrow="The menu"
        title="Eat with"
        accent="the season."
        description="Five categories, twenty-one dishes, and a kitchen that changes its mind when the market does. Order for delivery or pick up at either room."
      >
        <div className="flex flex-wrap gap-3">
          <LinkButton to="/order" variant="lime">
            Start an order
          </LinkButton>
          <LinkButton to="/locations" variant="light">
            Find a location
          </LinkButton>
        </div>
      </PageHeader>

      <section className="bg-cream px-5 py-12 md:px-10 md:py-16">
        <div className="mx-auto max-w-[1400px]">
          <div className="flex flex-col gap-5 border-b border-ink/10 pb-6 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="hide-scrollbar flex gap-2 overflow-x-auto"
              role="group"
              aria-label="Filter by category"
            >
              <button
                type="button"
                onClick={() => updateParams({ category: null }, true)}
                aria-pressed={!activeCategory}
                className={cn(
                  'shrink-0 rounded-full border px-4 py-2.5 text-[10px] font-bold uppercase tracking-[.14em] transition',
                  !activeCategory
                    ? 'border-ink bg-ink text-cream'
                    : 'border-ink/15 text-moss hover:border-ink/40 hover:text-ink',
                )}
              >
                All dishes
              </button>
              {activeCategories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => updateParams({ category: category.slug }, true)}
                  aria-pressed={activeCategory?.id === category.id}
                  className={cn(
                    'shrink-0 rounded-full border px-4 py-2.5 text-[10px] font-bold uppercase tracking-[.14em] transition',
                    activeCategory?.id === category.id
                      ? 'border-ink bg-ink text-cream'
                      : 'border-ink/15 text-moss hover:border-ink/40 hover:text-ink',
                  )}
                >
                  {category.name}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-moss"
              />
              <label htmlFor="menu-search" className="sr-only">
                Search the menu
              </label>
              <input
                id="menu-search"
                type="search"
                value={query}
                onChange={(event) => updateParams({ q: event.target.value || null }, true)}
                placeholder="Search dishes, ingredients…"
                className="w-full rounded-full border border-ink/15 bg-white/70 py-3 pl-11 pr-10 text-sm text-ink placeholder:text-moss/60 focus:border-olive focus:outline-none focus:ring-2 focus:ring-lime/70"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => updateParams({ q: null }, true)}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full hover:bg-ink/5"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              ) : null}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-moss">
              <SlidersHorizontal aria-hidden="true" className="size-3.5" />
              Dietary
            </span>
            {DIET_TAGS.map((tag) => {
              const active = diets.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleDiet(tag)}
                  aria-pressed={active}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.12em] transition',
                    active
                      ? 'border-olive bg-olive text-white'
                      : 'border-ink/15 text-moss hover:border-ink/35 hover:text-ink',
                  )}
                >
                  {dietLabel(tag)}
                </button>
              );
            })}
            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-1 text-[10px] font-bold uppercase tracking-[.14em] text-danger underline underline-offset-4"
              >
                Clear filters
              </button>
            ) : null}
          </div>

          {activeCategory ? (
            <p className="mt-6 max-w-2xl text-sm leading-6 text-moss">
              {activeCategory.description}
            </p>
          ) : null}

          <p className="mt-6 text-[10px] font-bold uppercase tracking-[.18em] text-moss" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'dish' : 'dishes'}
            {query ? ` matching “${query}”` : ''}
          </p>

          {filtered.length === 0 ? (
            <EmptyState
              className="mt-8"
              icon={<Search aria-hidden="true" className="size-6" />}
              title="Nothing matches yet"
              message="Try a different search, fewer dietary filters, or browse the whole menu."
              action={<Button onClick={clearFilters}>Clear filters</Button>}
            />
          ) : (
            <div className="mt-8 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <DishCard
                  key={item.id}
                  item={item}
                  onDetails={openDetails}
                  onAdd={addToCart}
                />
              ))}
            </div>
          )}

          <div className="mt-16 rounded-[2rem] bg-forest-700 px-6 py-10 text-cream md:flex md:items-center md:justify-between md:px-10">
            <div>
              <p className="eyebrow text-lime">Hungry now?</p>
              <p className="mt-3 max-w-lg font-display text-3xl leading-tight tracking-tight">
                Build your bag and we’ll take it from here.
              </p>
            </div>
            <LinkButton to="/order" variant="lime" className="mt-6 md:mt-0">
              Go to checkout
            </LinkButton>
          </div>
        </div>
      </section>

      <DishDialog item={selected} open={selected !== null} onClose={closeDetails} />
    </>
  );
}
