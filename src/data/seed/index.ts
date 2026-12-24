import type {
  AccountState,
  CatalogState,
  ImagesState,
  SessionMeta,
} from '@/data/schema';
import { SCHEMA_VERSION, SEED_VERSION } from '@/data/schema';
import { categories, createMenuItems } from './menu';
import { locations } from './locations';
import { createSeedOrders } from './orders';
import { siteContent } from './site';
import { createUsers } from './users';

export interface SeedData {
  catalog: CatalogState;
  account: AccountState;
  images: ImagesState;
  meta: SessionMeta;
}

export function createSeedCatalog(now: string): CatalogState {
  return {
    site: structuredClone(siteContent),
    locations: structuredClone(locations),
    categories: structuredClone(categories),
    items: createMenuItems(now),
    biteOverrides: {},
  };
}

export function createSeedAccount(now: string, catalog: CatalogState): AccountState {
  return {
    users: createUsers(now),
    currentUserId: null,
    orders: createSeedOrders(now, catalog.items, catalog.site),
    newsletter: [],
  };
}

export function createSeed(now: string = new Date().toISOString()): SeedData {
  const catalog = createSeedCatalog(now);
  return {
    catalog,
    account: createSeedAccount(now, catalog),
    images: {},
    meta: {
      schemaVersion: SCHEMA_VERSION,
      seedVersion: SEED_VERSION,
      createdAt: now,
      lastActiveAt: now,
    },
  };
}

export { categories } from './menu';
export { locations } from './locations';
export { siteContent } from './site';
