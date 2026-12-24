import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useUIStore, type ToastTone } from '@/store/ui';

const tones: Record<ToastTone, { className: string; Icon: typeof Info }> = {
  success: { className: 'border-success/30 bg-white text-ink', Icon: CheckCircle2 },
  error: { className: 'border-danger/30 bg-white text-ink', Icon: TriangleAlert },
  info: { className: 'border-ink/20 bg-white text-ink', Icon: Info },
};

const iconTone: Record<ToastTone, string> = {
  success: 'text-success',
  error: 'text-danger',
  info: 'text-olive',
};

export function Toaster() {
  const toasts = useUIStore((state) => state.toasts);
  const dismiss = useUIStore((state) => state.dismissToast);

  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex flex-col items-end gap-3 sm:left-auto sm:w-[min(26rem,calc(100vw-2rem))]"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const { className, Icon } = tones[toast.tone];
        return (
          <div
            key={toast.id}
            className={cn(
              'toast-enter pointer-events-auto flex w-full items-start gap-3 rounded-2xl border p-4 shadow-[0_18px_50px_rgba(5,13,8,.18)]',
              className,
            )}
            role="status"
          >
            <Icon aria-hidden="true" className={cn('mt-0.5 size-5 shrink-0', iconTone[toast.tone])} />
            <div className="flex-1 text-sm leading-6">
              <p>{toast.message}</p>
              {toast.action && toast.actionLabel ? (
                <button
                  type="button"
                  className="mt-2 text-[11px] font-bold uppercase tracking-[.16em] text-olive underline underline-offset-4 hover:text-ink"
                  onClick={() => {
                    toast.action?.();
                    dismiss(toast.id);
                  }}
                >
                  {toast.actionLabel}
                </button>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="grid size-7 shrink-0 place-items-center rounded-full text-moss transition hover:bg-ink/5 hover:text-ink"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
