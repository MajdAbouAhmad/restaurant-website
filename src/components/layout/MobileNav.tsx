import { useNavigate } from 'react-router';
import { ArrowRight, ArrowUpRight, LayoutDashboard, ShoppingBag, UserRound } from 'lucide-react';
import { LINKEDIN_URL } from '@/data/links';
import { Dialog } from '@/components/ui/Dialog';
import { useCurrentUser } from '@/store/selectors';
import { useUIStore } from '@/store/ui';

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNav({ open, onClose }: MobileNavProps) {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const openCart = useUIStore((state) => state.openCart);

  const go = (to: string) => {
    onClose();
    navigate(to);
  };

  return (
    <Dialog open={open} onClose={onClose} title="Navigate" size="sm">
      <nav aria-label="Mobile" className="flex flex-col divide-y divide-ink/10">
        {[
          { label: 'Home', to: '/' },
          { label: 'Menu', to: '/menu' },
          { label: 'Order', to: '/order' },
          { label: 'Locations', to: '/locations' },
          { label: 'Our story', to: '/about' },
        ].map((item) => (
          <button
            key={item.to}
            type="button"
            onClick={() => go(item.to)}
            className="flex items-center justify-between py-4 text-left font-display text-3xl tracking-tight transition hover:text-olive"
          >
            {item.label}
            <ArrowRight aria-hidden="true" className="size-5" />
          </button>
        ))}
        <a
          href={LINKEDIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClose}
          className="flex items-center justify-between py-4 text-left font-display text-3xl tracking-tight transition hover:text-olive"
        >
          My LinkedIn
          <ArrowUpRight aria-hidden="true" className="size-5" />
        </a>
      </nav>

      <div className="mt-8 grid gap-3">
        <button
          type="button"
          onClick={() => {
            onClose();
            openCart();
          }}
          className="flex items-center gap-3 rounded-xl border border-ink/15 px-4 py-3 text-sm font-semibold"
        >
          <ShoppingBag aria-hidden="true" className="size-4" /> View cart
        </button>
        <button
          type="button"
          onClick={() => go(user ? '/account' : '/login')}
          className="flex items-center gap-3 rounded-xl border border-ink/15 px-4 py-3 text-sm font-semibold"
        >
          <UserRound aria-hidden="true" className="size-4" />
          {user ? `Account · ${user.name}` : 'Sign in'}
        </button>
        {user?.role === 'owner' ? (
          <button
            type="button"
            onClick={() => go('/admin')}
            className="flex items-center gap-3 rounded-xl border border-ink/15 px-4 py-3 text-sm font-semibold"
          >
            <LayoutDashboard aria-hidden="true" className="size-4" /> Owner dashboard
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => go('/order')}
          className="mt-2 rounded-full bg-ink px-5 py-4 text-[11px] font-bold uppercase tracking-[.16em] text-white"
        >
          Start an order
        </button>
      </div>
    </Dialog>
  );
}
