import { NavLink, Outlet, useNavigate } from 'react-router';
import { LayoutDashboard, LogOut, MapPin, ReceiptText, UserRound } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useCurrentUser } from '@/store/selectors';
import { useAccountStore } from '@/store/account';
import { usePageMeta } from '@/hooks/usePageMeta';

const tabs = [
  { label: 'Overview', to: '/account', end: true, Icon: UserRound },
  { label: 'Orders', to: '/account/orders', Icon: ReceiptText },
  { label: 'Addresses', to: '/account/addresses', Icon: MapPin },
  { label: 'Profile', to: '/account/profile', Icon: UserRound },
];

export function AccountLayout() {
  usePageMeta('Your account', 'Manage your One More Bite profile, orders, and addresses.', {
    noindex: true,
  });
  const user = useCurrentUser();
  const logout = useAccountStore((state) => state.logout);
  const navigate = useNavigate();

  return (
    <div className="min-h-[70vh] bg-cream">
      <header className="bg-forest-800 px-5 pb-10 pt-32 text-cream md:px-10 md:pt-40">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-lime">Your account</p>
            <h1 className="mt-4 font-display text-[clamp(2.8rem,5vw,4.5rem)] leading-[.9] tracking-[-.04em]">
              Hello, <span className="italic text-lime">{user?.name.split(' ')[0] ?? 'friend'}.</span>
            </h1>
            <p className="mt-3 text-sm text-cream/55">{user?.email}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {user?.role === 'owner' ? (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[.14em] text-white transition hover:bg-lime hover:text-ink"
              >
                <LayoutDashboard aria-hidden="true" className="size-4" />
                Owner dashboard
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[.14em] text-white transition hover:bg-white hover:text-ink"
            >
              <LogOut aria-hidden="true" className="size-4" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="border-b border-ink/10 bg-cream">
        <div className="mx-auto max-w-[1200px] px-5 md:px-10">
          <nav aria-label="Account" className="hide-scrollbar flex gap-1 overflow-x-auto">
            {tabs.map(({ label, to, end, Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'flex shrink-0 items-center gap-2 border-b-2 px-4 py-4 text-[10px] font-bold uppercase tracking-[.16em] transition',
                    isActive
                      ? 'border-ink text-ink'
                      : 'border-transparent text-moss hover:text-ink',
                  )
                }
              >
                <Icon aria-hidden="true" className="size-3.5" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-10 md:py-16">
        <Outlet />
      </div>
    </div>
  );
}
