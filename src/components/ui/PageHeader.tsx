import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  accent?: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  accent,
  description,
  children,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn('bg-forest-800 px-5 pb-16 pt-32 text-cream md:px-10 md:pb-24 md:pt-40', className)}>
      <div className="mx-auto max-w-[1400px]">
        <p className="eyebrow text-lime">{eyebrow}</p>
        <h1 className="mt-5 max-w-5xl font-display text-[clamp(3.2rem,7vw,7rem)] leading-[.85] tracking-[-.045em]">
          {title}
          {accent ? <span className="block italic text-lime">{accent}</span> : null}
        </h1>
        {description ? (
          <p className="mt-7 max-w-xl text-base leading-7 text-cream/65">{description}</p>
        ) : null}
        {children ? <div className="mt-9">{children}</div> : null}
      </div>
    </header>
  );
}
