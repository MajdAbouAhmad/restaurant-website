import { beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '@/lib/storage/keys';

beforeEach(() => {
  sessionStorage.clear();
  vi.resetModules();
});

async function loadSession() {
  return import('@/lib/storage/session');
}

describe('session storage', () => {
  it('seeds every slice on a first visit', async () => {
    const { ensureSession, readSlice, readMeta } = await loadSession();
    const { catalogStateSchema, accountStateSchema, cartStateSchema, imagesStateSchema } =
      await import('@/data/schema');

    ensureSession();
    expect(readMeta()?.schemaVersion).toBe(1);
    expect(sessionStorage.getItem(STORAGE_KEYS.catalog)).toBeTruthy();
    expect(sessionStorage.getItem(STORAGE_KEYS.account)).toBeTruthy();
    expect(sessionStorage.getItem(STORAGE_KEYS.images)).toBeTruthy();
    expect(sessionStorage.getItem(STORAGE_KEYS.cart)).toBeTruthy();

    const catalog = readSlice(STORAGE_KEYS.catalog, catalogStateSchema, () => {
      throw new Error('should not reseed');
    });
    const account = readSlice(STORAGE_KEYS.account, accountStateSchema, () => {
      throw new Error('should not reseed');
    });
    expect(catalog.items.length).toBeGreaterThan(0);
    expect(account.users.some((user) => user.role === 'owner')).toBe(true);
    expect(readSlice(STORAGE_KEYS.cart, cartStateSchema, () => ({ lines: [] }))).toEqual({
      lines: [],
    });
    expect(readSlice(STORAGE_KEYS.images, imagesStateSchema, () => ({}))).toEqual({});
  });

  it('persists a slice and reads it back', async () => {
    const { ensureSession, persistSlice, readSlice } = await loadSession();
    const { cartStateSchema } = await import('@/data/schema');
    ensureSession();
    expect(persistSlice(STORAGE_KEYS.cart, { lines: [{ itemId: 'item-ribeye', qty: 2 }] }).ok).toBe(
      true,
    );
    const cart = readSlice(STORAGE_KEYS.cart, cartStateSchema, () => ({ lines: [] }));
    expect(cart.lines).toEqual([{ itemId: 'item-ribeye', qty: 2 }]);
  });

  it('repairs a corrupt slice without touching the others', async () => {
    const { ensureSession, readSlice } = await loadSession();
    const { accountStateSchema } = await import('@/data/schema');
    ensureSession();

    const account = readSlice(STORAGE_KEYS.account, accountStateSchema, () => {
      throw new Error('missing');
    });
    const custom = { ...account, newsletter: ['keep@example.com'] };
    sessionStorage.setItem(STORAGE_KEYS.account, JSON.stringify(custom));
    sessionStorage.setItem(STORAGE_KEYS.catalog, '{ not json');

    vi.resetModules();
    const fresh = await loadSession();
    fresh.ensureSession();

    const repairedAccount = fresh.readSlice(STORAGE_KEYS.account, accountStateSchema, () => {
      throw new Error('should not reseed');
    });
    expect(repairedAccount.newsletter).toEqual(['keep@example.com']);
    const catalogRaw = sessionStorage.getItem(STORAGE_KEYS.catalog);
    expect(() => JSON.parse(catalogRaw ?? '')).not.toThrow();
  });

  it('clears and reseeds when the schema version changes', async () => {
    const { ensureSession } = await loadSession();
    ensureSession();
    const meta = JSON.parse(sessionStorage.getItem(STORAGE_KEYS.meta) ?? '{}');
    sessionStorage.setItem(
      STORAGE_KEYS.meta,
      JSON.stringify({ ...meta, schemaVersion: 999 }),
    );
    sessionStorage.setItem(STORAGE_KEYS.account, JSON.stringify({ hacked: true }));

    vi.resetModules();
    const fresh = await loadSession();
    fresh.ensureSession();
    const accountRaw = sessionStorage.getItem(STORAGE_KEYS.account) ?? '';
    expect(accountRaw).not.toContain('hacked');
    expect(JSON.parse(accountRaw).users.length).toBeGreaterThan(0);
  });

  it('reports storage usage and resets everything', async () => {
    const { ensureSession, storageUsage, resetEverything, readMeta } = await loadSession();
    ensureSession();
    expect(storageUsage()).toBeGreaterThan(0);
    resetEverything();
    expect(readMeta()?.schemaVersion).toBe(1);
    expect(storageUsage()).toBeGreaterThan(0);
  });
});
