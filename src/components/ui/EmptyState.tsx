import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  message: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, message, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-[2rem] border border-dashed border-ink/20 bg-white/40 px-6 py-16 text-center',
        className,
      )}
    >
      {icon ? (
        <div className="mb-5 grid size-14 place-items-center rounded-full bg-lime/50 text-ink">
          {icon}
        </div>
      ) : null}
      <h2 className="font-display text-3xl tracking-tight">{title}</h2>
      <p className="mt-3 max-w-md text-sm leading-7 text-moss">{message}</p>
      {action ? <div className="mt-7">{action}</div> : null}
    </div>
  );
}
