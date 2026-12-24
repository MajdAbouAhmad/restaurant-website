import { isRouteErrorResponse, useLocation, useRouteError } from 'react-router';
import { RefreshCw, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { LinkButton } from '@/components/ui/LinkButton';

export function RouteErrorBoundary() {
  const error = useRouteError();
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'An unexpected error occurred.';

  return (
    <div className="grid min-h-screen place-items-center bg-cream px-5 py-16 text-ink">
      <div className="w-full max-w-xl rounded-[2rem] border border-ink/10 bg-white/70 p-8 text-center md:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-warning/10 text-warning">
          <TriangleAlert aria-hidden="true" className="size-6" />
        </span>
        <h1 className="mt-6 font-display text-4xl tracking-tight">Something went wrong</h1>
        <p className="mt-4 text-sm leading-7 text-moss">
          {isAdmin
            ? 'The owner tools hit an unexpected problem. Your demo data is still in this tab — try reloading, or head back to the dashboard.'
            : 'This page hit an unexpected problem. Your demo data is still in this tab — try reloading.'}
        </p>
        <p className="mt-3 break-words rounded-xl bg-ink/5 px-4 py-3 font-mono text-xs text-moss">
          {message}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button
            onClick={() => window.location.reload()}
            icon={<RefreshCw aria-hidden="true" className="size-4" />}
          >
            Reload the page
          </Button>
          {isAdmin ? (
            <LinkButton to="/admin" variant="outline">
              Back to dashboard
            </LinkButton>
          ) : (
            <LinkButton to="/" variant="outline">
              Back home
            </LinkButton>
          )}
        </div>
      </div>
    </div>
  );
}
