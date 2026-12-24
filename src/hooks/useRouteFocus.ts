import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

/**
 * Move focus to the active layout's main landmark after client-side
 * navigation, so keyboard and screen-reader users start at the new page
 * content instead of the link they just followed.
 *
 * On a hard page load we leave focus alone (the browser starts at the top).
 * When a layout mounts because of a client-side navigation — for example
 * crossing from the public site into `/admin` — the history index is greater
 * than zero, so focus still moves.
 */
export function useRouteFocus(): void {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) {
      const index = (window.history.state as { idx?: number } | null)?.idx ?? 0;
      if (index > 0) document.querySelector('main')?.focus({ preventScroll: true });
      return;
    }
    previousPath.current = pathname;
    document.querySelector('main')?.focus({ preventScroll: true });
  }, [pathname]);
}
