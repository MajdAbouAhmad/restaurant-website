import type { CatalogState, MenuItem } from '@/data/schema';
import { formatDateKey } from './hours';

export function bitePool(catalog: Pick<CatalogState, 'items'>): MenuItem[] {
  return catalog.items
    .filter((item) => item.available && item.featured)
    .sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name));
}

/** Deterministic rotation with a per-date CMS override. */
export function getBiteOfDay(
  catalog: Pick<CatalogState, 'items' | 'biteOverrides'>,
  date: Date = new Date(),
): MenuItem | null {
  const key = formatDateKey(date);
  const overrideId = catalog.biteOverrides[key];
  if (overrideId) {
    const override = catalog.items.find((item) => item.id === overrideId && item.available);
    if (override) return override;
  }

  const pool = bitePool(catalog);
  if (pool.length === 0) return null;

  const [year, month, day] = key.split('-').map(Number);
  const days = Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
  return pool[((days % pool.length) + pool.length) % pool.length];
}
