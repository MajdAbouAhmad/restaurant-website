import { useEffect } from 'react';
import { flushCart, useCartStore } from '@/store/cart';
import { useAccountStore } from '@/store/account';
import { useCatalogStore } from '@/store/catalog';
import { useImagesStore } from '@/store/images';
import { useUIStore } from '@/store/ui';
import { collectReferencedImageIds } from '@/lib/images';
import { MESSAGES } from '@/lib/messages';
import { hadStorageWarning, storageIsPersistent, touchSession } from '@/lib/storage/session';

/** Drop cart lines whose dish was deleted (CMS edits, imports, stale sessions). */
function pruneStaleCartLines(): void {
  const valid = new Set(useCatalogStore.getState().items.map((item) => item.id));
  const removed = useCartStore.getState().prune(valid);
  if (removed > 0) {
    useUIStore.getState().pushToast({ tone: 'info', message: MESSAGES.cartPruned });
  }
}

/**
 * Boot-only cleanup for uploads orphaned by an abandoned edit (for example a
 * dirty dish editor that was closed or reloaded before saving). Form state is
 * never persisted, so at boot any upload the catalog does not reference is
 * safe to drop.
 */
function pruneOrphanUploads(): void {
  const referenced = collectReferencedImageIds(useCatalogStore.getState());
  const store = useImagesStore.getState();
  for (const id of Object.keys(store.images)) {
    if (!referenced.has(id)) store.remove(id);
  }
}

/** App-level demo behaviours: order ticker, cart flush, storage warning. */
export function useAppLifecycle(): void {
  const advanceOrders = useAccountStore((state) => state.advanceOrders);
  const setStorageWarning = useUIStore((state) => state.setStorageWarning);

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== 'visible') return;
      advanceOrders();
      pruneStaleCartLines();
    };
    pruneOrphanUploads();
    tick();
    // Re-check whenever the catalog changes so a dish deleted in the CMS
    // disappears from an open cart immediately.
    const unsubscribeCatalog = useCatalogStore.subscribe(() => pruneStaleCartLines());
    const interval = window.setInterval(tick, 30_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        tick();
        touchSession();
      }
    };
    const onPageHide = () => {
      flushCart();
      touchSession();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);

    if (!storageIsPersistent() || hadStorageWarning()) {
      setStorageWarning(true);
    }

    return () => {
      window.clearInterval(interval);
      unsubscribeCatalog();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [advanceOrders, setStorageWarning]);
}
