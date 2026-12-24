import { describe, expect, it } from 'vitest';
import type { CatalogState, MenuItem } from '@/data/schema';
import { getBiteOfDay } from '@/lib/bite';
import { formatDateKey } from '@/lib/hours';

function item(id: string, overrides: Partial<MenuItem> = {}): MenuItem {
  return {
    id,
    slug: id,
    name: id,
    description: 'Test dish',
    priceCents: 2000,
    categoryId: 'cat',
    image: null,
    diet: [],
    allergens: [],
    ageRestricted: false,
    available: true,
    featured: true,
    sort: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function catalog(items: MenuItem[], overrides: Record<string, string> = {}): CatalogState {
  return {
    site: {} as CatalogState['site'],
    locations: [],
    categories: [],
    items,
    biteOverrides: overrides,
  };
}

const date = new Date('2026-06-10T19:00:00.000Z');

describe('bite of the day', () => {
  it('returns null with no featured dishes', () => {
    expect(getBiteOfDay(catalog([item('a', { featured: false })]), date)).toBeNull();
  });

  it('is deterministic for the same date', () => {
    const first = getBiteOfDay(catalog([item('a'), item('b'), item('c')]), date);
    const second = getBiteOfDay(catalog([item('a'), item('b'), item('c')]), date);
    expect(first?.id).toBe(second?.id);
  });

  it('uses an override for the matching date', () => {
    const key = formatDateKey(date);
    const result = getBiteOfDay(catalog([item('a'), item('b')], { [key]: 'b' }), date);
    expect(result?.id).toBe('b');
  });

  it('ignores an override for an unavailable dish', () => {
    const key = formatDateKey(date);
    const result = getBiteOfDay(
      catalog([item('a'), item('b', { available: false })], { [key]: 'b' }),
      date,
    );
    expect(result?.id).toBe('a');
  });

  it('ignores an override for a missing dish', () => {
    const key = formatDateKey(date);
    const result = getBiteOfDay(catalog([item('a')], { [key]: 'missing' }), date);
    expect(result?.id).toBe('a');
  });
});
