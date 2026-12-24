import { create } from 'zustand';
import {
  cartStateSchema,
  MAX_CART_LINES,
  MAX_CART_QTY,
  type CartLine,
  type CartState,
} from '@/data/schema';
import { MESSAGES, storageErrorMessage } from '@/lib/messages';
import { STORAGE_KEYS } from '@/lib/storage/keys';
import { persistSlice, readSlice } from '@/lib/storage/session';
import { useUIStore } from './ui';

interface CartStore extends CartState {
  add: (itemId: string, qty?: number) => boolean;
  setQty: (itemId: string, qty: number) => void;
  remove: (itemId: string) => void;
  /** Drop lines whose dish no longer exists. Returns how many lines were removed. */
  prune: (validItemIds: ReadonlySet<string>) => number;
  clear: () => void;
  replace: (lines: CartLine[]) => void;
}

let timer: ReturnType<typeof window.setTimeout> | null = null;

function schedulePersist(state: CartState): void {
  if (timer) window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    timer = null;
    const result = persistSlice(STORAGE_KEYS.cart, state);
    if (!result.ok) {
      useUIStore
        .getState()
        .pushToast({ tone: 'error', message: storageErrorMessage(result.code) });
    }
  }, 200);
}

/** Flush on pagehide/unmount so a reload never loses the latest line change. */
export function flushCart(): void {
  if (timer) {
    window.clearTimeout(timer);
    timer = null;
  }
  const { lines } = useCartStore.getState();
  persistSlice(STORAGE_KEYS.cart, { lines });
}

export const useCartStore = create<CartStore>()((set, get) => ({
  ...readSlice(STORAGE_KEYS.cart, cartStateSchema, () => ({ lines: [] })),
  add: (itemId, qty = 1) => {
    const lines = get().lines;
    const existing = lines.find((line) => line.itemId === itemId);
    if (!existing && lines.length >= MAX_CART_LINES) {
      useUIStore.getState().pushToast({ tone: 'error', message: MESSAGES.cartFull });
      return false;
    }
    if (existing && existing.qty >= MAX_CART_QTY) {
      useUIStore.getState().pushToast({ tone: 'error', message: MESSAGES.maxQty });
      return false;
    }
    const next = existing
      ? lines.map((line) =>
          line.itemId === itemId
            ? { ...line, qty: Math.min(MAX_CART_QTY, line.qty + qty) }
            : line,
        )
      : [...lines, { itemId, qty: Math.min(MAX_CART_QTY, Math.max(1, qty)) }];
    set({ lines: next });
    schedulePersist({ lines: next });
    return true;
  },
  setQty: (itemId, qty) => {
    const clamped = Math.max(0, Math.min(MAX_CART_QTY, Math.round(qty)));
    const next =
      clamped === 0
        ? get().lines.filter((line) => line.itemId !== itemId)
        : get().lines.map((line) =>
            line.itemId === itemId ? { ...line, qty: clamped } : line,
          );
    set({ lines: next });
    schedulePersist({ lines: next });
  },
  remove: (itemId) => {
    const next = get().lines.filter((line) => line.itemId !== itemId);
    set({ lines: next });
    schedulePersist({ lines: next });
  },
  prune: (validItemIds) => {
    const lines = get().lines;
    const next = lines.filter((line) => validItemIds.has(line.itemId));
    if (next.length === lines.length) return 0;
    set({ lines: next });
    flushCart();
    return lines.length - next.length;
  },
  clear: () => {
    set({ lines: [] });
    schedulePersist({ lines: [] });
    flushCart();
  },
  replace: (lines) => {
    set({ lines });
    schedulePersist({ lines });
  },
}));
