import { Link } from 'react-router';
import { cn } from '@/lib/cn';

export function BrandMark({
  light = false,
  className,
}: {
  light?: boolean;
  className?: string;
}) {
  return (
    <Link to="/" className={cn('group flex items-center gap-3', className)}>
      <svg
        aria-hidden="true"
        viewBox="0 0 40 40"
        className={cn('size-9 shrink-0', light ? 'text-lime' : 'text-olive')}
      >
        <circle cx="20" cy="20" r="17.5" fill="none" stroke="currentColor" />
        <path
          d="M12 25c5-2 7-7 8-14 1 7 3 12 8 14M14 28h12"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
        />
      </svg>
      {/* The visible wordmark is hidden from assistive tech so the link reads
          as a single, clear destination that still contains the visible text. */}
      <span aria-hidden="true" className={cn('leading-[0.85]', light ? 'text-white' : 'text-ink')}>
        <span className="block font-display text-xl tracking-tight">one more</span>
        <span
          className={cn(
            'block font-display text-xl italic',
            light ? 'text-lime' : 'text-olive',
          )}
        >
          bite.
        </span>
      </span>
      <span className="sr-only">One More Bite, home</span>
    </Link>
  );
}
