import { create } from 'zustand';
import { newId } from '@/lib/id';

export type ToastTone = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  message: string;
  tone: ToastTone;
  actionLabel?: string;
  action?: () => void;
}

interface UIState {
  toasts: Toast[];
  cartOpen: boolean;
  navOpen: boolean;
  storageWarning: boolean;
  pushToast: (toast: Omit<Toast, 'id'> | string) => string;
  dismissToast: (id: string) => void;
  openCart: () => void;
  closeCart: () => void;
  setNavOpen: (open: boolean) => void;
  setStorageWarning: (warning: boolean) => void;
}

export const useUIStore = create<UIState>()((set, get) => ({
  toasts: [],
  cartOpen: false,
  navOpen: false,
  storageWarning: false,
  pushToast: (input) => {
    const toast: Toast = {
      id: newId('toast'),
      tone: 'info',
      ...(typeof input === 'string' ? { message: input } : input),
    };
    set({ toasts: [...get().toasts.slice(-3), toast] });
    window.setTimeout(() => {
      set({ toasts: get().toasts.filter((item) => item.id !== toast.id) });
    }, toast.action ? 8000 : 4500);
    return toast.id;
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((toast) => toast.id !== id) }),
  openCart: () => set({ cartOpen: true }),
  closeCart: () => set({ cartOpen: false }),
  setNavOpen: (navOpen) => set({ navOpen }),
  setStorageWarning: (storageWarning) => set({ storageWarning }),
}));
