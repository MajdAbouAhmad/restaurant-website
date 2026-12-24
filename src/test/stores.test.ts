import { beforeEach, describe, expect, it } from 'vitest';
import { MAX_UPLOADS, type ImageRecord, type MenuItem, type Order } from '@/data/schema';
import { MESSAGES } from '@/lib/messages';
import { useCatalogStore } from '@/store/catalog';
import { useAccountStore, resetLoginAttempts } from '@/store/account';
import { useCartStore } from '@/store/cart';
import { useImagesStore } from '@/store/images';
import { useUIStore } from '@/store/ui';

function upload(id: string): ImageRecord {
  return {
    id,
    fullDataUrl: 'data:image/webp;base64,AA==',
    thumbDataUrl: 'data:image/webp;base64,AA==',
    width: 10,
    height: 10,
    bytes: 1,
    alt: 'Test photo',
    createdAt: '2026-01-01T00:00:00.000Z',
  };
}

function dish(id: string, overrides: Partial<MenuItem> = {}): MenuItem {
  return {
    id,
    slug: id,
    name: `Dish ${id}`,
    description: 'A dish created by the test suite.',
    priceCents: 1800,
    categoryId: 'cat-fire',
    image: null,
    diet: [],
    allergens: [],
    ageRestricted: false,
    available: true,
    featured: false,
    sort: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

beforeEach(() => {
  useCatalogStore.getState().resetCatalog();
  useAccountStore.getState().resetAccount(useCatalogStore.getState());
  useCartStore.getState().clear();
  useImagesStore.getState().reset();
  useUIStore.setState({ toasts: [] });
  resetLoginAttempts();
});

describe('catalog store', () => {
  it('adds, updates, and removes a dish', () => {
    const store = useCatalogStore.getState();
    const before = store.items.length;
    expect(store.upsertItem(dish('item-test'))).toBe(true);
    expect(useCatalogStore.getState().items).toHaveLength(before + 1);

    useCatalogStore.getState().upsertItem({ ...dish('item-test'), available: false });
    expect(
      useCatalogStore.getState().items.find((item) => item.id === 'item-test')?.available,
    ).toBe(false);

    const removed = useCatalogStore.getState().removeItem('item-test');
    expect(removed?.id).toBe('item-test');
    expect(useCatalogStore.getState().items).toHaveLength(before);

    expect(useCatalogStore.getState().restoreItem(removed as MenuItem)).toBe(true);
    expect(useCatalogStore.getState().items.some((item) => item.id === 'item-test')).toBe(true);
  });

  it('duplicates a dish with a unique slug and name', () => {
    useCatalogStore.getState().upsertItem(dish('item-test'));
    const copy = useCatalogStore.getState().duplicateItem('item-test');
    expect(copy?.name).toContain('(copy)');
    expect(copy?.slug).not.toBe('item-test');
    expect(useCatalogStore.getState().items.filter((item) => item.name.includes('(copy)'))).toHaveLength(
      1,
    );
  });

  it('moves items within their category', () => {
    useCatalogStore.getState().upsertItem(dish('item-a'));
    useCatalogStore.getState().upsertItem(dish('item-b'));
    const siblings = useCatalogStore
      .getState()
      .items.filter((item) => item.categoryId === 'cat-fire')
      .sort((a, b) => a.sort - b.sort);
    const last = siblings[siblings.length - 1];
    expect(useCatalogStore.getState().moveItem(last.id, -1)).toBe(true);
    const after = useCatalogStore
      .getState()
      .items.filter((item) => item.categoryId === 'cat-fire')
      .sort((a, b) => a.sort - b.sort);
    expect(after[after.length - 2].id).toBe(last.id);
  });

  it('blocks deleting a category that still has dishes', () => {
    const result = useCatalogStore.getState().removeCategory('cat-fire');
    expect(result.ok).toBe(false);
    expect(result.reason).toContain('Move or delete');
  });

  it('sets and clears a bite override', () => {
    useCatalogStore.getState().setBiteOverride('2026-06-10', 'item-ribeye');
    expect(useCatalogStore.getState().biteOverrides['2026-06-10']).toBe('item-ribeye');
    useCatalogStore.getState().clearBiteOverride('2026-06-10');
    expect(useCatalogStore.getState().biteOverrides['2026-06-10']).toBeUndefined();
  });

  it('rejects an invalid mutation instead of persisting a catalog that would reseed on reload', () => {
    const site = useCatalogStore.getState().site;
    const saved = useCatalogStore.getState().updateSite({
      ...site,
      hero: {
        ...site.hero,
        primaryCta: { label: 'Bad link', href: 'javascript:alert(1)' },
      },
    });
    expect(saved).toBe(false);
    expect(useCatalogStore.getState().site.hero.primaryCta.href).toBe(site.hero.primaryCta.href);
    expect(useUIStore.getState().toasts.at(-1)?.message).toBe(MESSAGES.saveInvalid);
  });
});

describe('cart store', () => {
  it('prunes lines whose dish no longer exists', () => {
    useCartStore.getState().add('item-ribeye', 1);
    useCartStore.getState().add('item-gone', 2);
    const removed = useCartStore.getState().prune(new Set(['item-ribeye']));
    expect(removed).toBe(1);
    expect(useCartStore.getState().lines).toEqual([{ itemId: 'item-ribeye', qty: 1 }]);
    expect(useCartStore.getState().prune(new Set(['item-ribeye']))).toBe(0);
  });
});

describe('images store', () => {
  it('enforces the upload cap but allows replacing a photo at the cap', () => {
    for (let index = 0; index < MAX_UPLOADS; index += 1) {
      expect(useImagesStore.getState().add(upload(`img-${index}`))).toBe(true);
    }
    expect(useImagesStore.getState().add(upload('img-extra'))).toBe(false);
    expect(useImagesStore.getState().add(upload('img-replacement'), 'img-missing')).toBe(false);
    expect(useImagesStore.getState().add(upload('img-replacement'), 'img-0')).toBe(true);
    expect(useImagesStore.getState().images['img-replacement']).toBeTruthy();
  });
});

describe('account store', () => {
  it('signs in with the seeded demo customer', async () => {
    const result = await useAccountStore.getState().login('demo@onemorebite.com', 'Demo1234!');
    expect(result.ok).toBe(true);
    expect(useAccountStore.getState().currentUser()?.email).toBe('demo@onemorebite.com');
    useAccountStore.getState().logout();
    expect(useAccountStore.getState().currentUser()).toBeNull();
  });

  it('rejects a wrong password without revealing the account', async () => {
    const result = await useAccountStore.getState().login('demo@onemorebite.com', 'wrong');
    expect(result.ok).toBe(false);
    expect(result.error).toBe('Email or password is incorrect.');
    expect(useAccountStore.getState().currentUser()).toBeNull();
  });

  it('adds, updates, and removes an address', async () => {
    await useAccountStore.getState().login('demo@onemorebite.com', 'Demo1234!');
    const added = useAccountStore.getState().addAddress({
      label: 'Studio',
      line1: '9 Test Ave',
      city: 'Portland',
      state: 'OR',
      zip: '97209',
      isDefault: false,
    });
    expect(added.ok).toBe(true);
    const user = useAccountStore.getState().currentUser();
    const address = user?.addresses.find((entry) => entry.label === 'Studio');
    expect(address).toBeTruthy();

    useAccountStore.getState().updateAddress({ ...(address as NonNullable<typeof address>), label: 'Office' });
    expect(
      useAccountStore.getState().currentUser()?.addresses.some((entry) => entry.label === 'Office'),
    ).toBe(true);

    useAccountStore.getState().removeAddress(address!.id);
    expect(
      useAccountStore.getState().currentUser()?.addresses.some((entry) => entry.id === address!.id),
    ).toBe(false);
  });

  it('refuses a duplicate email on registration', async () => {
    const result = await useAccountStore
      .getState()
      .register('Copy Cat', 'demo@onemorebite.com', 'Demo1234!');
    expect(result.ok).toBe(false);
    expect(result.error).toContain('already exists');
  });

  it('rejects an invalid order without persisting it', () => {
    const before = useAccountStore.getState().orders.length;
    const invalid: Order = {
      id: 'ord-invalid',
      number: 'OMB-TEST-0001',
      customer: { name: 'Test Guest', email: 'guest@example.com', phone: '5035550100' },
      fulfillment: 'pickup',
      locationId: 'loc-alder',
      slot: { type: 'asap' },
      lines: [{ itemId: 'item-ribeye', name: 'Ribeye', unitPriceCents: 5200, qty: 1 }],
      totals: {
        subtotalCents: 5200,
        deliveryFeeCents: 0,
        taxCents: 0,
        tipCents: 12.5,
        totalCents: 5212.5,
      },
      status: 'received',
      statusHistory: [{ status: 'received', at: '2026-01-01T00:00:00.000Z', by: 'system' }],
      placedAt: '2026-01-01T00:00:00.000Z',
      paymentMethod: 'cash',
    };
    expect(useAccountStore.getState().addOrder(invalid)).toBe(false);
    expect(useAccountStore.getState().orders).toHaveLength(before);
    expect(useUIStore.getState().toasts.at(-1)?.message).toBe(MESSAGES.saveInvalid);
  });
});
