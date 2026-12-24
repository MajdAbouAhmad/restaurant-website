import { useCallback } from 'react';
import type { MenuItem } from '@/data/schema';
import { MESSAGES } from '@/lib/messages';
import { useCartStore } from '@/store/cart';
import { useUIStore } from '@/store/ui';

export function useAddToCart() {
  const add = useCartStore((state) => state.add);
  const openCart = useUIStore((state) => state.openCart);
  const pushToast = useUIStore((state) => state.pushToast);

  return useCallback(
    (item: MenuItem, qty = 1): boolean => {
      if (!item.available) {
        pushToast({ tone: 'error', message: MESSAGES.soldOut });
        return false;
      }
      const ok = add(item.id, qty);
      if (ok) {
        pushToast({
          tone: 'success',
          message: MESSAGES.cartAdded(item.name),
          actionLabel: 'View cart',
          action: openCart,
        });
      }
      return ok;
    },
    [add, openCart, pushToast],
  );
}
