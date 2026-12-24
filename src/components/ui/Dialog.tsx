import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  bodyClassName?: string;
}

const sizes = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
};

// Stacked dialogs share one scroll lock: remember how many are open and the
// page's original overflow so closing the top dialog doesn't unlock the page
// beneath another open one.
let scrollLocks = 0;
let previousBodyOverflow = '';

function lockBodyScroll(): void {
  if (scrollLocks === 0) {
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  scrollLocks += 1;
}

function unlockBodyScroll(): void {
  if (scrollLocks === 0) return;
  scrollLocks -= 1;
  if (scrollLocks === 0) document.body.style.overflow = previousBodyOverflow;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  className,
  bodyClassName,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    if (!open) return;
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, [open]);

  return (
    // Clicking the backdrop is a pointer-only shortcut; the close button and
    // the native Escape key provide keyboard access to the same action.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        'm-auto w-[calc(100%-2rem)] rounded-[2rem] border border-white/10 bg-cream p-0 text-ink shadow-[0_40px_120px_rgba(5,13,8,.5)] backdrop:bg-forest-900/75 backdrop:backdrop-blur-sm',
        sizes[size],
        className,
      )}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      <div className="flex max-h-[88vh] flex-col">
        <header className="flex items-start justify-between gap-6 border-b border-ink/10 px-6 py-5 md:px-8">
          <div>
            <h2 id={titleId} className="font-display text-2xl leading-tight tracking-tight md:text-3xl">
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className="mt-2 text-sm leading-6 text-moss">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-ink/15 text-ink transition hover:bg-ink hover:text-cream"
            aria-label="Close dialog"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </header>
        <div className={cn('overflow-y-auto px-6 py-6 md:px-8', bodyClassName)}>{children}</div>
        {footer ? (
          <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-ink/10 px-6 py-5 md:px-8">
            {footer}
          </footer>
        ) : null}
      </div>
    </dialog>
  );
}
