import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router';
import { Menu as MenuIcon, ShoppingBag, UserRound } from 'lucide-react';
import { LINKEDIN_URL } from '@/data/links';
import { cn } from '@/lib/cn';
import { useCartCount, useCurrentUser } from '@/store/selectors';
import { useUIStore } from '@/store/ui';
import { BrandMark } from './BrandMark';
import { useHeaderTheme } from './header-theme';
import { MobileNav } from './MobileNav';

const navItems = [
  { label: 'Menu', to: '/menu' },
  { label: 'Locations', to: '/locations' },
  { label: 'Our story', to: '/about' },
];

export function SiteHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const { overHero } = useHeaderTheme();
  const cartCount = useCartCount();
  const user = useCurrentUser();
  const openCart = useUIStore((state) => state.openCart);
  const navOpen = useUIStore((state) => state.navOpen);
  const setNavOpen = useUIStore((state) => state.setNavOpen);
  // Once the page moves, the hero copy starts sliding under the fixed header.
  // Swap to the solid cream bar immediately so the two never overlap.
  const [scrolled, setScrolled] = useState(false);
  const transparent = location.pathname === '/' && overHero && !scrolled;

  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname, setNavOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 transition-colors duration-300',
          transparent
            ? 'bg-transparent text-white'
            : 'border-b border-ink/10 bg-cream/95 text-ink backdrop-blur-md',
        )}
      >
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-5 py-4 md:px-10 md:py-5">
          <BrandMark light={transparent} />

          <nav aria-label="Primary" className="hidden items-center gap-9 lg:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className="nav-link whitespace-nowrap text-[11px] font-bold uppercase tracking-[.2em] transition hover:opacity-70"
              >
                {item.label}
              </NavLink>
            ))}
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-link whitespace-nowrap text-[11px] font-bold uppercase tracking-[.2em] transition hover:opacity-70"
            >
              My LinkedIn
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </nav>

          <div className="flex items-center gap-2 md:gap-3">
            <button
              type="button"
              onClick={openCart}
              className={cn(
                'relative grid size-11 place-items-center rounded-full border transition',
                transparent
                  ? 'border-white/40 text-white hover:bg-white hover:text-ink'
                  : 'border-ink/15 text-ink hover:bg-ink hover:text-cream',
              )}
              aria-label={`Open cart${cartCount > 0 ? `, ${cartCount} items` : ''}`}
            >
              <ShoppingBag aria-hidden="true" className="size-4" />
              {cartCount > 0 ? (
                <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-lime px-1 text-[10px] font-bold leading-5 text-ink">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => navigate(user ? '/account' : '/login')}
              className={cn(
                'hidden size-11 place-items-center rounded-full border transition sm:grid',
                transparent
                  ? 'border-white/40 text-white hover:bg-white hover:text-ink'
                  : 'border-ink/15 text-ink hover:bg-ink hover:text-cream',
              )}
              aria-label={user ? `Account for ${user.name}` : 'Sign in'}
            >
              <UserRound aria-hidden="true" className="size-4" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/order')}
              className={cn(
                'hidden rounded-full px-5 py-3 text-[10px] font-bold uppercase tracking-[.16em] transition sm:block',
                transparent
                  ? 'border border-white/45 text-white hover:bg-white hover:text-ink'
                  : 'bg-ink text-white hover:bg-olive',
              )}
            >
              Order now
            </button>

            <button
              type="button"
              onClick={() => setNavOpen(true)}
              className={cn(
                'grid size-11 place-items-center rounded-full border transition lg:hidden',
                transparent
                  ? 'border-white/40 text-white'
                  : 'border-ink/15 text-ink hover:bg-ink hover:text-cream',
              )}
              aria-label="Open navigation"
              aria-haspopup="dialog"
            >
              <MenuIcon aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>
      </header>
      <MobileNav open={navOpen} onClose={() => setNavOpen(false)} />
    </>
  );
}
