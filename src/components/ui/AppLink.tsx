import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { isInternalPath } from '@/data/schema';

interface AppLinkProps {
  to: string;
  className?: string;
  children: ReactNode;
}

/**
 * Routes internal paths through React Router and opens full https:// links
 * (allowed in CMS content) in a new tab. Anything else falls back to an
 * internal path so a bad value never becomes an unsafe href.
 */
export function AppLink({ to, className, children }: AppLinkProps) {
  const href = to.trim();
  if (isInternalPath(href)) {
    return (
      <Link to={href} className={className}>
        {children}
      </Link>
    );
  }
  if (href.startsWith('https://')) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link to="/" className={className}>
      {children}
    </Link>
  );
}
