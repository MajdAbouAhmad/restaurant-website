import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { LockKeyhole, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { LinkButton } from '@/components/ui/LinkButton';
import { useCurrentUser } from '@/store/selectors';
import { useAccountStore } from '@/store/account';

function fromLocation(pathname: string, search: string): string {
  const from = `${pathname}${search}`;
  return from.startsWith('/') && !from.startsWith('//') ? from : '/account';
}

export function RequireUser({ children }: { children: ReactNode }) {
  const user = useCurrentUser();
  const location = useLocation();
  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: fromLocation(location.pathname, location.search) }}
        replace
      />
    );
  }
  return <>{children}</>;
}

export function RequireOwner({ children }: { children: ReactNode }) {
  const user = useCurrentUser();
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: fromLocation(location.pathname, location.search) }}
        replace
      />
    );
  }

  if (user.role !== 'owner') {
    return <Forbidden />;
  }

  return <>{children}</>;
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const user = useCurrentUser();
  if (user) {
    return <Navigate to={user.role === 'owner' ? '/admin' : '/account'} replace />;
  }
  return <>{children}</>;
}

export function Forbidden() {
  const logout = useAccountStore((state) => state.logout);

  return (
    <div className="bg-cream px-5 pb-24 pt-32 md:px-10 md:pt-40">
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-ink/10 bg-white/55 p-8 text-center md:p-12">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-warning/10 text-warning">
          <ShieldAlert aria-hidden="true" className="size-6" />
        </span>
        <h1 className="mt-6 font-display text-4xl tracking-tight">Owner access only</h1>
        <p className="mt-4 text-sm leading-7 text-moss">
          This area is for the restaurant owner. Sign out and use the demo owner account if
          you’d like to tour the CMS.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button onClick={logout} icon={<LockKeyhole aria-hidden="true" className="size-4" />}>
            Sign out
          </Button>
          <LinkButton to="/account" variant="outline">
            Back to my account
          </LinkButton>
        </div>
        <p className="mt-6 text-xs text-moss">
          Owner demo: owner@onemorebite.com · Owner1234! — see the{' '}
          <Link to="/login" className="underline underline-offset-2">
            sign-in page
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
