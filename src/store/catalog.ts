import { create } from 'zustand';
import {
  catalogStateSchema,
  type Category,
  type CatalogState,
  type DeliveryConfig,
  type MenuItem,
  type SiteContent,
} from '@/data/schema';
import { createSeedCatalog } from '@/data/seed';
import { newId } from '@/lib/id';
import { MESSAGES, storageErrorMessage } from '@/lib/messages';
import { uniqueSlug } from '@/lib/slug';
import { STORAGE_KEYS } from '@/lib/storage/keys';
import {
  persistSlice,
  readSlice,
  resetCatalogStorage,
} from '@/lib/storage/session';
import { useUIStore } from './ui';

function categoryOrder(categories: Category[]): Map<string, number> {
  return new Map(categories.map((category) => [category.id, category.sort]));
}

export function sortMenuItems(items: MenuItem[], categories: Category[]): MenuItem[] {
  const order = categoryOrder(categories);
  return [...items].sort((a, b) => {
    const categoryDelta =
      (order.get(a.categoryId) ?? 999) - (order.get(b.categoryId) ?? 999);
    if (categoryDelta !== 0) return categoryDelta;
    if (a.sort !== b.sort) return a.sort - b.sort;
    return a.name.localeCompare(b.name);
  });
}

interface CatalogStore extends CatalogState {
  save: (next: CatalogState) => boolean;
  updateSite: (site: SiteContent) => boolean;
  updateDelivery: (delivery: DeliveryConfig) => boolean;
  upsertItem: (item: MenuItem) => boolean;
  removeItem: (id: string) => MenuItem | null;
  restoreItem: (item: MenuItem) => boolean;
  duplicateItem: (id: string) => MenuItem | null;
  moveItem: (id: string, delta: -1 | 1) => boolean;
  upsertCategory: (category: Category) => boolean;
  removeCategory: (id: string) => { ok: boolean; reason?: string };
  moveCategory: (id: string, delta: -1 | 1) => boolean;
  setBiteOverride: (dateKey: string, itemId: string) => boolean;
  clearBiteOverride: (dateKey: string) => boolean;
  replaceCatalog: (catalog: CatalogState) => void;
  resetCatalog: () => void;
}

function initialCatalog(): CatalogState {
  return readSlice(STORAGE_KEYS.catalog, catalogStateSchema, () =>
    createSeedCatalog(new Date().toISOString()),
  );
}

export const useCatalogStore = create<CatalogStore>()((set, get) => {
  const notifyFailure = (code?: 'quota' | 'unavailable') => {
    useUIStore.getState().pushToast({ tone: 'error', message: storageErrorMessage(code) });
  };

  const save = (next: CatalogState): boolean => {
    // Validate every mutation before writing. If invalid data reached
    // storage, the next boot would reject the slice and reseed the catalog.
    const parsed = catalogStateSchema.safeParse(next);
    if (!parsed.success) {
      useUIStore.getState().pushToast({ tone: 'error', message: MESSAGES.saveInvalid });
      return false;
    }
    const result = persistSlice(STORAGE_KEYS.catalog, parsed.data);
    if (!result.ok) {
      notifyFailure(result.code);
      return false;
    }
    set(parsed.data);
    return true;
  };

  return {
    ...initialCatalog(),
    save,
    updateSite: (site) => save({ ...get(), site }),
    updateDelivery: (delivery) => save({ ...get(), site: { ...get().site, delivery } }),
    upsertItem: (item) => {
      const state = get();
      const exists = state.items.some((entry) => entry.id === item.id);
      const siblings = state.items.filter((entry) => entry.categoryId === item.categoryId);
      const nextItem: MenuItem = {
        ...item,
        sort: exists
          ? item.sort
          : siblings.reduce((max, entry) => Math.max(max, entry.sort), -1) + 1,
        updatedAt: new Date().toISOString(),
      };
      const items = exists
        ? state.items.map((entry) => (entry.id === item.id ? nextItem : entry))
        : [...state.items, nextItem];
      return save({ ...state, items });
    },
    removeItem: (id) => {
      const state = get();
      const removed = state.items.find((item) => item.id === id) ?? null;
      if (!removed) return null;
      const items = state.items.filter((item) => item.id !== id);
      const biteOverrides = Object.fromEntries(
        Object.entries(state.biteOverrides).filter(([, itemId]) => itemId !== id),
      );
      return save({ ...state, items, biteOverrides }) ? removed : null;
    },
    restoreItem: (item) => {
      const state = get();
      if (state.items.some((entry) => entry.id === item.id)) return true;
      return save({ ...state, items: [...state.items, item] });
    },
    duplicateItem: (id) => {
      const state = get();
      const source = state.items.find((item) => item.id === id);
      if (!source) return null;
      const now = new Date().toISOString();
      const copy: MenuItem = {
        ...source,
        id: newId('item'),
        name: `${source.name} (copy)`.slice(0, 80),
        slug: uniqueSlug(`${source.slug}-copy`, state.items.map((item) => item.slug)),
        sort: source.sort + 1,
        createdAt: now,
        updatedAt: now,
      };
      const saved = save({ ...state, items: [...state.items, copy] });
      return saved ? copy : null;
    },
    moveItem: (id, delta) => {
      const state = get();
      const item = state.items.find((entry) => entry.id === id);
      if (!item) return false;
      const siblings = state.items
        .filter((entry) => entry.categoryId === item.categoryId)
        .sort((a, b) => a.sort - b.sort);
      const index = siblings.findIndex((entry) => entry.id === id);
      const target = index + delta;
      if (index < 0 || target < 0 || target >= siblings.length) return false;
      const reordered = [...siblings];
      [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
      const sortById = new Map(reordered.map((entry, order) => [entry.id, order]));
      const items = state.items.map((entry) =>
        sortById.has(entry.id) ? { ...entry, sort: sortById.get(entry.id) ?? entry.sort } : entry,
      );
      return save({ ...state, items });
    },
    upsertCategory: (category) => {
      const state = get();
      const exists = state.categories.some((entry) => entry.id === category.id);
      const nextCategory = {
        ...category,
        sort: exists
          ? category.sort
          : state.categories.reduce((max, entry) => Math.max(max, entry.sort), -1) + 1,
      };
      const categories = exists
        ? state.categories.map((entry) =>
            entry.id === category.id ? nextCategory : entry,
          )
        : [...state.categories, nextCategory];
      return save({ ...state, categories });
    },
    removeCategory: (id) => {
      const state = get();
      if (state.items.some((item) => item.categoryId === id)) {
        return {
          ok: false,
          reason: 'Move or delete the dishes in this category first.',
        };
      }
      return {
        ok: save({ ...state, categories: state.categories.filter((entry) => entry.id !== id) }),
      };
    },
    moveCategory: (id, delta) => {
      const state = get();
      const categories = [...state.categories].sort((a, b) => a.sort - b.sort);
      const index = categories.findIndex((entry) => entry.id === id);
      const target = index + delta;
      if (index < 0 || target < 0 || target >= categories.length) return false;
      [categories[index], categories[target]] = [categories[target], categories[index]];
      return save({
        ...state,
        categories: categories.map((entry, order) => ({ ...entry, sort: order })),
      });
    },
    setBiteOverride: (dateKey, itemId) =>
      save({
        ...get(),
        biteOverrides: { ...get().biteOverrides, [dateKey]: itemId },
      }),
    clearBiteOverride: (dateKey) => {
      const state = get();
      const biteOverrides = { ...state.biteOverrides };
      delete biteOverrides[dateKey];
      return save({ ...state, biteOverrides });
    },
    replaceCatalog: (catalog) => set(catalog),
    resetCatalog: () => {
      const catalog = resetCatalogStorage();
      set(catalog);
    },
  };
});
