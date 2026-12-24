import { useEffect, useState } from 'react';
import { NavLink, Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router';
import {
  ChartNoAxesColumn,
  ChefHat,
  ClipboardList,
  Flame,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Settings,
  Store,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { SESSION_BUDGET_BYTES } from '@/data/schema';
import { useRouteFocus } from '@/hooks/useRouteFocus';
import { cn } from '@/lib/cn';
import { formatBytes } from '@/lib/images';
import { storageUsage } from '@/lib/storage/session';
import { useCurrentUser } from '@/store/selectors';
import { useAccountStore } from '@/store/account';
import { Dialog } from '@/components/ui/Dialog';
import { Toaster } from '@/components/ui/Toaster';

const navItems = [
  { label: 'Dashboard', to: '/admin', end: true, Icon: LayoutDashboard },
  { label: 'Menu', to: '/admin/menu', Icon: UtensilsCrossed },
  { label: 'Categories', to: '/admin/categories', Icon: FolderTree },
  { label: 'Orders', to: '/admin/orders', Icon: ClipboardList },
  { label: 'Bite of the day', to: '/admin/bite', Icon: Flame },
  { label: 'Content', to: '/admin/content', Icon: ChefHat },
  { label: 'Data & settings', to: '/admin/settings', Icon: Settings },
];

function useStorageMeter() {
  const location = useLocation();
  const [used, setUsed] = useState(() => storageUsage());

  useEffect(() => {
    setUsed(storageUsage());
    const interval = window.setInterval(() => setUsed(storageUsage()), 4000);
    return () => window.clearInterval(interval);
  }, [location.pathname, location.key]);

  return used;
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Admin" className="space-y-1">
      {navItems.map(({ label, to, end, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
              isActive
                ? 'bg-lime text-ink'
                : 'text-cream/65 hover:bg-white/10 hover:text-white',
            )
          }
        >
          <Icon aria-hidden="true" className="size-4" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

function StorageMeter({ used }: { used: number }) {
  const percent = Math.min(100, Math.round((used / SESSION_BUDGET_BYTES) * 100));
  return (
    <div className="rounded-xl border border-white/15 p-3">
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[.14em] text-cream/50">
        <span>Storage</span>
        <span>{percent}%</span>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-label="Demo storage used"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn('h-full rounded-full', percent > 85 ? 'bg-danger' : 'bg-lime')}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-2 text-[10px] text-cream/40">
        {formatBytes(used)} of {formatBytes(SESSION_BUDGET_BYTES)}
      </p>
    </div>
  );
}

export function AdminLayout() {
  useRouteFocus();
  const user = useCurrentUser();
  const logout = useAccountStore((state) => state.logout);
  const navigate = useNavigate();
  const used = useStorageMeter();
  const [navOpen, setNavOpen] = useState(false);
  const [banner, setBanner] = useState(true);

  return (
    <div className="min-h-screen bg-[#f5f2e9] text-ink">
      <a
        href="#admin-main"
        className="sr-only z-[70] rounded-full bg-lime px-5 py-3 text-[11px] font-bold uppercase tracking-[.16em] text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to admin content
      </a>

      <div className="lg:grid lg:grid-cols-[16rem_1fr]">
        <aside className="sticky top-0 hidden h-screen flex-col bg-forest-900 p-5 text-cream lg:flex">
          <div className="flex items-center gap-3 px-1">
            <span className="grid size-10 place-items-center rounded-full bg-lime text-ink">
              <Store aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="font-display text-lg leading-none">One More Bite</p>
              <p className="mt-1 text-[9px] font-bold uppercase tracking-[.16em] text-lime">
                Owner CMS
              </p>
            </div>
          </div>

          <div className="mt-8 flex-1">
            <SidebarNav />
          </div>

          <div className="space-y-3">
            <StorageMeter used={used} />
            <NavLink
              to="/"
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-cream/60 transition hover:bg-white/10 hover:text-white"
            >
              <ChartNoAxesColumn aria-hidden="true" className="size-3.5" />
              View public site
            </NavLink>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-0 z-30 border-b border-ink/10 bg-[#f5f2e9]/95 backdrop-blur">
            <div className="flex items-center justify-between gap-4 px-5 py-3 md:px-8">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setNavOpen(true)}
                  className="grid size-10 place-items-center rounded-full border border-ink/15 lg:hidden"
                  aria-label="Open admin navigation"
                >
                  <MenuIcon aria-hidden="true" className="size-5" />
                </button>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[.16em] text-moss">
                    Owner dashboard
                  </p>
                  <p className="font-display text-xl leading-tight">{user?.name ?? 'Owner'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="hidden rounded-full border border-ink/15 px-4 py-2 text-[10px] font-bold uppercase tracking-[.14em] transition hover:bg-ink hover:text-cream sm:block"
                >
                  View site
                </button>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2 text-[10px] font-bold uppercase tracking-[.14em] transition hover:bg-ink hover:text-cream"
                >
                  <LogOut aria-hidden="true" className="size-3.5" />
                  Sign out
                </button>
              </div>
            </div>
          </header>

          {banner ? (
            <div className="flex items-start justify-between gap-4 border-b border-warning/20 bg-warning/10 px-5 py-3 text-xs leading-5 text-warning md:px-8">
              <p>
                Demo CMS — changes live in this tab only and reset when it closes. Nothing
                here is a real restaurant.
              </p>
              <button
                type="button"
                onClick={() => setBanner(false)}
                aria-label="Dismiss demo notice"
                className="grid size-6 shrink-0 place-items-center rounded-full hover:bg-warning/10"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </div>
          ) : null}

          <main
            id="admin-main"
            tabIndex={-1}
            className="px-5 py-8 focus:outline-none md:px-8 md:py-10"
          >
            <Outlet />
          </main>
        </div>
      </div>

      <Dialog open={navOpen} onClose={() => setNavOpen(false)} title="Admin navigation" size="sm">
        <div className="bg-forest-900 p-4 text-cream">
          <SidebarNav onNavigate={() => setNavOpen(false)} />
          <div className="mt-4">
            <StorageMeter used={used} />
          </div>
        </div>
      </Dialog>

      <Toaster />
      <ScrollRestoration />
    </div>
  );
}
