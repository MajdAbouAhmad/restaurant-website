import { useMemo } from 'react';
import type { CartLine, MenuItem, Order } from '@/data/schema';
import { useAccountStore } from './account';
import { useCartStore } from './cart';
import { useCatalogStore } from './catalog';

export interface CartDetail {
  line: CartLine;
  item: MenuItem;
  lineTotalCents: number;
}

export function useCartDetails(): CartDetail[] {
  const lines = useCartStore((state) => state.lines);
  const items = useCatalogStore((state) => state.items);
  return useMemo(() => {
    const byId = new Map(items.map((item) => [item.id, item]));
    return lines.flatMap((line) => {
      const item = byId.get(line.itemId);
      if (!item) return [];
      return [{ line, item, lineTotalCents: item.priceCents * line.qty }];
    });
  }, [lines, items]);
}

export function useCartCount(): number {
  // Count only lines that still map to a dish, so the badge always matches
  // what the drawer and checkout can actually show.
  const details = useCartDetails();
  return useMemo(
    () => details.reduce((sum, entry) => sum + entry.line.qty, 0),
    [details],
  );
}

export function useCartSubtotal(): number {
  const details = useCartDetails();
  return useMemo(
    () => details.reduce((sum, entry) => sum + entry.lineTotalCents, 0),
    [details],
  );
}

export function useCurrentUser() {
  const users = useAccountStore((state) => state.users);
  const currentUserId = useAccountStore((state) => state.currentUserId);
  return useMemo(
    () => users.find((user) => user.id === currentUserId) ?? null,
    [users, currentUserId],
  );
}

export function useUserOrders(): Order[] {
  const orders = useAccountStore((state) => state.orders);
  const user = useCurrentUser();
  return useMemo(() => {
    if (!user) return [];
    return orders.filter(
      (order) =>
        order.userId === user.id ||
        order.customer.email.toLowerCase() === user.email.toLowerCase(),
    );
  }, [orders, user]);
}

export function useOrder(id: string | undefined): Order | null {
  const orders = useAccountStore((state) => state.orders);
  return useMemo(() => orders.find((order) => order.id === id) ?? null, [orders, id]);
}

export function useCategories() {
  const categories = useCatalogStore((state) => state.categories);
  return useMemo(
    () => [...categories].sort((a, b) => a.sort - b.sort),
    [categories],
  );
}

export function useLocations() {
  const locations = useCatalogStore((state) => state.locations);
  return locations;
}

export function useSite() {
  return useCatalogStore((state) => state.site);
}

export function useMenuItems() {
  const items = useCatalogStore((state) => state.items);
  const categories = useCatalogStore((state) => state.categories);
  return useMemo(() => {
    const order = new Map(categories.map((category) => [category.id, category.sort]));
    return [...items].sort((a, b) => {
      const delta = (order.get(a.categoryId) ?? 999) - (order.get(b.categoryId) ?? 999);
      return delta !== 0 ? delta : a.sort - b.sort || a.name.localeCompare(b.name);
    });
  }, [items, categories]);
}

export function useAvailableItems(): MenuItem[] {
  const items = useMenuItems();
  return useMemo(() => items.filter((item) => item.available), [items]);
}
