import { Outlet, ScrollRestoration } from 'react-router';
import { TriangleAlert, X } from 'lucide-react';
import { useRouteFocus } from '@/hooks/useRouteFocus';
import { useUIStore } from '@/store/ui';
import { CartDrawer } from './CartDrawer';
import { HeaderThemeProvider } from './header-theme';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { Toaster } from '@/components/ui/Toaster';

function StorageNotice() {
  const warning = useUIStore((state) => state.storageWarning);
  const dismiss = useUIStore((state) => state.setStorageWarning);
  if (!warning) return null;
  return (
    <div
      className="fixed bottom-4 left-4 z-[60] flex max-w-sm items-start gap-3 rounded-2xl border border-warning/30 bg-white p-4 text-sm leading-6 text-ink shadow-xl"
      role="status"
    >
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-warning" />
      <p>
        This browser is blocking local storage. The demo still works, but changes won’t survive
        a reload.
      </p>
      <button
        type="button"
        onClick={() => dismiss(false)}
        aria-label="Dismiss storage notice"
        className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-ink/5"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}

export function SiteLayout() {
  useRouteFocus();
  return (
    <HeaderThemeProvider>
      <a
        href="#main"
        className="sr-only z-[70] rounded-full bg-lime px-5 py-3 text-[11px] font-bold uppercase tracking-[.16em] text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="min-h-[60vh] focus:outline-none">
        <Outlet />
      </main>
      <SiteFooter />
      <CartDrawer />
      <StorageNotice />
      <Toaster />
      <ScrollRestoration />
    </HeaderThemeProvider>
  );
}
