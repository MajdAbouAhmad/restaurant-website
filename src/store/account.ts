import { create } from 'zustand';
import {
  accountStateSchema,
  type AccountState,
  type Address,
  type CatalogState,
  type Order,
  type OrderStatus,
  type User,
} from '@/data/schema';
import { createSeed } from '@/data/seed';
import { hashPassword, verifyPassword } from '@/lib/crypto';
import { newId } from '@/lib/id';
import { MESSAGES, storageErrorMessage } from '@/lib/messages';
import { applyStatus, autoProgressOrder } from '@/lib/orders';
import { STORAGE_KEYS } from '@/lib/storage/keys';
import {
  persistSlice,
  readSlice,
  resetAccountStorage,
} from '@/lib/storage/session';
import { useUIStore } from './ui';

interface LoginAttempt {
  count: number;
  until: number;
}

const attempts = new Map<string, LoginAttempt>();

export function resetLoginAttempts(): void {
  attempts.clear();
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AccountStore extends AccountState {
  currentUser: () => User | null;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (name: string, email: string, password: string) => Promise<AuthResult>;
  logout: () => void;
  updateProfile: (name: string, email: string) => AuthResult;
  changePassword: (current: string, next: string) => Promise<AuthResult>;
  addAddress: (address: Omit<Address, 'id'>) => AuthResult;
  updateAddress: (address: Address) => AuthResult;
  removeAddress: (id: string) => void;
  toggleFavorite: (itemId: string) => void;
  addOrder: (order: Order) => boolean;
  updateOrder: (order: Order) => boolean;
  setOrderStatus: (id: string, status: OrderStatus, by: 'owner' | 'customer') => Order | null;
  advanceOrders: (now?: Date) => void;
  joinNewsletter: (email: string) => AuthResult;
  replaceAccount: (account: AccountState) => void;
  resetAccount: (catalog: CatalogState) => void;
  clearOrders: () => void;
}

function initialAccount(): AccountState {
  return readSlice(
    STORAGE_KEYS.account,
    accountStateSchema,
    () => createSeed(new Date().toISOString()).account,
  );
}

export const useAccountStore = create<AccountStore>()((set, get) => {
  const notifyFailure = (code?: 'quota' | 'unavailable') => {
    useUIStore.getState().pushToast({ tone: 'error', message: storageErrorMessage(code) });
  };

  const save = (next: AccountState): boolean => {
    const parsed = accountStateSchema.safeParse(next);
    if (!parsed.success) {
      useUIStore.getState().pushToast({ tone: 'error', message: MESSAGES.saveInvalid });
      return false;
    }
    const result = persistSlice(STORAGE_KEYS.account, parsed.data);
    if (!result.ok) {
      notifyFailure(result.code);
      return false;
    }
    set(parsed.data);
    return true;
  };

  const publicState = (): AccountState => {
    const { users, currentUserId, orders, newsletter } = get();
    return { users, currentUserId, orders, newsletter };
  };

  return {
    ...initialAccount(),
    currentUser: () => {
      const { users, currentUserId } = get();
      return users.find((user) => user.id === currentUserId) ?? null;
    },
    login: async (email, password) => {
      const normalized = email.trim().toLowerCase();
      const attempt = attempts.get(normalized);
      if (attempt && attempt.until > Date.now()) {
        const seconds = Math.ceil((attempt.until - Date.now()) / 1000);
        return {
          ok: false,
          error: `Too many attempts. Try again in ${seconds} seconds.`,
        };
      }

      const users = get().users;
      const user = users.find((entry) => entry.email === normalized);
      const dummy = users[0]?.password;
      const record = user?.password ?? dummy;
      const valid = record ? await verifyPassword(password, record) : false;

      if (!user || !valid) {
        const nextCount = (attempt?.count ?? 0) + 1;
        attempts.set(normalized, {
          count: nextCount,
          until: nextCount >= 5 ? Date.now() + 60_000 : 0,
        });
        return { ok: false, error: MESSAGES.wrongLogin };
      }

      attempts.delete(normalized);
      save({ ...publicState(), currentUserId: user.id });
      return { ok: true };
    },
    register: async (name, email, password) => {
      const normalized = email.trim().toLowerCase();
      if (get().users.some((user) => user.email === normalized)) {
        return { ok: false, error: MESSAGES.duplicateEmail };
      }
      const record = await hashPassword(password);
      const user: User = {
        id: newId('user'),
        name: name.trim(),
        email: normalized,
        role: 'customer',
        password: record,
        addresses: [],
        favoriteItemIds: [],
        createdAt: new Date().toISOString(),
      };
      const saved = save({
        ...publicState(),
        users: [...get().users, user],
        currentUserId: user.id,
      });
      return saved ? { ok: true } : { ok: false, error: MESSAGES.quota };
    },
    logout: () => {
      save({ ...publicState(), currentUserId: null });
      useUIStore.getState().pushToast(MESSAGES.signedOut);
    },
    updateProfile: (name, email) => {
      const user = get().currentUser();
      if (!user) return { ok: false, error: MESSAGES.wrongLogin };
      const normalized = email.trim().toLowerCase();
      const duplicate = get().users.some(
        (entry) => entry.id !== user.id && entry.email === normalized,
      );
      if (duplicate) return { ok: false, error: MESSAGES.duplicateEmail };
      const users = get().users.map((entry) =>
        entry.id === user.id ? { ...entry, name: name.trim(), email: normalized } : entry,
      );
      return save({ ...publicState(), users })
        ? { ok: true }
        : { ok: false, error: MESSAGES.quota };
    },
    changePassword: async (current, next) => {
      const user = get().currentUser();
      if (!user) return { ok: false, error: MESSAGES.wrongLogin };
      const valid = await verifyPassword(current, user.password);
      if (!valid) return { ok: false, error: 'Current password is incorrect.' };
      const password = await hashPassword(next);
      const users = get().users.map((entry) =>
        entry.id === user.id ? { ...entry, password } : entry,
      );
      return save({ ...publicState(), users })
        ? { ok: true }
        : { ok: false, error: MESSAGES.quota };
    },
    addAddress: (address) => {
      const user = get().currentUser();
      if (!user) return { ok: false, error: MESSAGES.wrongLogin };
      if (user.addresses.length >= 6) {
        return { ok: false, error: 'You can save up to 6 addresses in this demo.' };
      }
      const entry: Address = { ...address, id: newId('addr') };
      let addresses = [...user.addresses, entry];
      if (entry.isDefault) {
        addresses = addresses.map((item) =>
          item.id === entry.id ? item : { ...item, isDefault: false },
        );
      }
      if (addresses.length === 1) {
        addresses = addresses.map((item) => ({ ...item, isDefault: true }));
      }
      const users = get().users.map((item) =>
        item.id === user.id ? { ...item, addresses } : item,
      );
      return save({ ...publicState(), users })
        ? { ok: true }
        : { ok: false, error: MESSAGES.quota };
    },
    updateAddress: (address) => {
      const user = get().currentUser();
      if (!user) return { ok: false, error: MESSAGES.wrongLogin };
      let addresses = user.addresses.map((item) =>
        item.id === address.id ? address : item,
      );
      if (address.isDefault) {
        addresses = addresses.map((item) =>
          item.id === address.id ? item : { ...item, isDefault: false },
        );
      }
      const users = get().users.map((item) =>
        item.id === user.id ? { ...item, addresses } : item,
      );
      return save({ ...publicState(), users })
        ? { ok: true }
        : { ok: false, error: MESSAGES.quota };
    },
    removeAddress: (id) => {
      const user = get().currentUser();
      if (!user) return;
      const addresses = user.addresses.filter((item) => item.id !== id);
      if (addresses.length > 0 && !addresses.some((item) => item.isDefault)) {
        addresses[0] = { ...addresses[0], isDefault: true };
      }
      const users = get().users.map((item) =>
        item.id === user.id ? { ...item, addresses } : item,
      );
      save({ ...publicState(), users });
    },
    toggleFavorite: (itemId) => {
      const user = get().currentUser();
      if (!user) return;
      const favoriteItemIds = user.favoriteItemIds.includes(itemId)
        ? user.favoriteItemIds.filter((id) => id !== itemId)
        : [...user.favoriteItemIds, itemId];
      const users = get().users.map((item) =>
        item.id === user.id ? { ...item, favoriteItemIds } : item,
      );
      save({ ...publicState(), users });
    },
    addOrder: (order) => save({ ...publicState(), orders: [order, ...get().orders] }),
    updateOrder: (order) =>
      save({
        ...publicState(),
        orders: get().orders.map((entry) => (entry.id === order.id ? order : entry)),
      }),
    setOrderStatus: (id, status, by) => {
      const order = get().orders.find((entry) => entry.id === id);
      if (!order) return null;
      const next = applyStatus(order, status, by);
      if (next === order) return null;
      return save({
        ...publicState(),
        orders: get().orders.map((entry) => (entry.id === id ? next : entry)),
      })
        ? next
        : null;
    },
    advanceOrders: (now = new Date()) => {
      const orders = get().orders.map((order) => autoProgressOrder(order, now) ?? order);
      if (orders.every((order, index) => order === get().orders[index])) return;
      const result = persistSlice(STORAGE_KEYS.account, { ...publicState(), orders });
      if (result.ok) set({ orders });
    },
    joinNewsletter: (email) => {
      const normalized = email.trim().toLowerCase();
      if (get().newsletter.includes(normalized)) {
        return { ok: false, error: MESSAGES.newsletterDuplicate };
      }
      return save({ ...publicState(), newsletter: [...get().newsletter, normalized] })
        ? { ok: true }
        : { ok: false, error: MESSAGES.quota };
    },
    replaceAccount: (account) => set(account),
    resetAccount: (catalog) => {
      const account = resetAccountStorage(catalog);
      set(account);
    },
    clearOrders: () => {
      save({ ...publicState(), orders: [] });
    },
  };
});
