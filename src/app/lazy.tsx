import { Suspense, lazy, type ComponentType, type ReactElement } from 'react';

/**
 * Loads a named export from a lazily imported route module and wraps it in a
 * Suspense boundary. Keeps every feature module on its own chunk so the home
 * route only ships the hero and the sections a first-time visitor sees.
 */
export function lazyRoute<T extends Record<string, ComponentType<never>>>(
  loader: () => Promise<T>,
  name: keyof T & string,
  props?: Record<string, unknown>,
): ReactElement {
  const Component = lazy(async () => {
    const module = await loader();
    return { default: module[name] as ComponentType<Record<string, unknown> | undefined> };
  });

  return (
    <Suspense fallback={<RouteFallback />}>
      <Component {...props} />
    </Suspense>
  );
}

function RouteFallback() {
  return (
    <div className="min-h-[60svh] bg-cream px-5 py-24 md:px-10" role="status" aria-live="polite">
      <div className="mx-auto max-w-6xl animate-pulse space-y-5">
        <div className="h-3 w-24 rounded-full bg-ink/10" />
        <div className="h-10 w-2/3 rounded-2xl bg-ink/10" />
        <div className="h-4 w-1/2 rounded-full bg-ink/10" />
        <div className="grid gap-4 pt-8 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-56 rounded-3xl bg-ink/10" />
          <div className="h-56 rounded-3xl bg-ink/10" />
          <div className="h-56 rounded-3xl bg-ink/10" />
        </div>
      </div>
      <span className="sr-only">Loading page…</span>
    </div>
  );
}
