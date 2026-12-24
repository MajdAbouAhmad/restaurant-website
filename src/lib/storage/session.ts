import type { ZodType } from 'zod';
import {
  SCHEMA_VERSION,
  SEED_VERSION,
  accountStateSchema,
  cartStateSchema,
  catalogStateSchema,
  imagesStateSchema,
  sessionMetaSchema,
  type AccountState,
  type CartState,
  type CatalogState,
  type ImagesState,
  type SessionMeta,
} from '@/data/schema';
import { createSeed, createSeedAccount, createSeedCatalog } from '@/data/seed';
import {
  clearNamespace,
  readRaw,
  removeRaw,
  usageBytes,
  writeRaw,
  isPersistentStorageAvailable,
} from './adapter';
import { STORAGE_KEYS, type StorageKey } from './keys';

export interface PersistResult {
  ok: boolean;
  code?: 'quota' | 'unavailable';
}

let initialized = false;
let storageWarning = false;

function parseJson<T>(raw: string | null, schema: ZodType<T>): T | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    const result = schema.safeParse(value);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

function writeSlice(key: StorageKey, value: unknown): PersistResult {
  try {
    writeRaw(key, JSON.stringify(value));
    return { ok: true };
  } catch (error) {
    storageWarning = true;
    const code =
      error instanceof Error && 'code' in error
        ? ((error as { code?: 'quota' | 'unavailable' }).code ?? 'unavailable')
        : 'unavailable';
    return { ok: false, code };
  }
}

function seedAll(now: string): void {
  const seed = createSeed(now);
  writeSlice(STORAGE_KEYS.meta, seed.meta);
  writeSlice(STORAGE_KEYS.catalog, seed.catalog);
  writeSlice(STORAGE_KEYS.account, seed.account);
  writeSlice(STORAGE_KEYS.images, seed.images);
  writeSlice(STORAGE_KEYS.cart, { lines: [] } satisfies CartState);
}

function repair<T>(key: StorageKey, schema: ZodType<T>, fallback: T): void {
  if (parseJson(readRaw(key), schema)) return;
  writeSlice(key, fallback);
}

/**
 * Run once before any store reads. Seeds a fresh tab, migrates/repairs corrupt
 * slices independently, and leaves unrelated slices untouched.
 */
export function ensureSession(): void {
  if (initialized) return;
  initialized = true;

  const now = new Date().toISOString();
  const meta = parseJson<SessionMeta>(readRaw(STORAGE_KEYS.meta), sessionMetaSchema);
  const versionOk =
    meta !== null &&
    meta.schemaVersion === SCHEMA_VERSION &&
    meta.seedVersion === SEED_VERSION;

  if (!versionOk) {
    clearNamespace();
    seedAll(now);
    return;
  }

  const seed = createSeed(now);
  repair(STORAGE_KEYS.catalog, catalogStateSchema, seed.catalog);
  repair(STORAGE_KEYS.account, accountStateSchema, seed.account);
  repair(STORAGE_KEYS.images, imagesStateSchema, seed.images);
  repair(STORAGE_KEYS.cart, cartStateSchema, { lines: [] });
  writeSlice(STORAGE_KEYS.meta, { ...meta, lastActiveAt: now });
}

export function readSlice<T>(key: StorageKey, schema: ZodType<T>, fallback: () => T): T {
  ensureSession();
  const parsed = parseJson(readRaw(key), schema);
  if (parsed) return parsed;
  const value = fallback();
  writeSlice(key, value);
  return value;
}

export function persistSlice(key: StorageKey, value: unknown): PersistResult {
  return writeSlice(key, value);
}

export function readMeta(): SessionMeta | null {
  ensureSession();
  return parseJson<SessionMeta>(readRaw(STORAGE_KEYS.meta), sessionMetaSchema);
}

export function touchSession(): void {
  const meta = readMeta();
  if (!meta) return;
  writeSlice(STORAGE_KEYS.meta, { ...meta, lastActiveAt: new Date().toISOString() });
}

export function storageUsage(): number {
  ensureSession();
  return usageBytes();
}

export function storageIsPersistent(): boolean {
  return isPersistentStorageAvailable;
}

export function hadStorageWarning(): boolean {
  return storageWarning;
}

export function resetCatalogStorage(): CatalogState {
  const catalog = createSeedCatalog(new Date().toISOString());
  writeSlice(STORAGE_KEYS.catalog, catalog);
  return catalog;
}

export function resetAccountStorage(catalog: CatalogState): AccountState {
  const account = createSeedAccount(new Date().toISOString(), catalog);
  writeSlice(STORAGE_KEYS.account, account);
  return account;
}

export function resetImagesStorage(): ImagesState {
  writeSlice(STORAGE_KEYS.images, {});
  return {};
}

export function resetCartStorage(): void {
  writeSlice(STORAGE_KEYS.cart, { lines: [] } satisfies CartState);
}

export function clearOrdersStorage(account: AccountState): AccountState {
  const next: AccountState = { ...account, orders: [] };
  writeSlice(STORAGE_KEYS.account, next);
  return next;
}

export function resetEverything(): void {
  clearNamespace();
  seedAll(new Date().toISOString());
}

export function clearStorageKey(key: StorageKey): void {
  removeRaw(key);
}
