import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { MESSAGES } from '@/lib/messages';
import { newsletterSchema, type NewsletterForm as NewsletterValues } from '@/lib/validation';
import { useAccountStore } from '@/store/account';
import { useUIStore } from '@/store/ui';

interface NewsletterFormProps {
  tone?: 'light' | 'dark';
  className?: string;
  compact?: boolean;
}

export function NewsletterForm({ tone = 'light', className, compact }: NewsletterFormProps) {
  const id = useId();
  const join = useAccountStore((state) => state.joinNewsletter);
  const pushToast = useUIStore((state) => state.pushToast);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterValues>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = (values: NewsletterValues) => {
    const result = join(values.email);
    if (result.ok) {
      pushToast({ tone: 'success', message: MESSAGES.newsletterJoined });
      reset();
    } else {
      pushToast({
        tone: result.error === MESSAGES.newsletterDuplicate ? 'info' : 'error',
        message: result.error ?? MESSAGES.quota,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={cn('w-full', className)} noValidate>
      <label
        htmlFor={`${id}-email`}
        className={cn(
          'text-[10px] font-bold uppercase tracking-[.2em]',
          tone === 'dark' ? 'text-white/70' : 'text-ink/70',
        )}
      >
        Join the list
      </label>
      <div
        className={cn(
          'mt-4 flex items-center border-b pb-2',
          tone === 'dark' ? 'border-white/35' : 'border-ink',
        )}
      >
        <input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          placeholder="Your email address"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? `${id}-error` : undefined}
          className={cn(
            'min-w-0 flex-1 rounded-sm bg-transparent py-2 text-base outline-none focus-visible:outline-2 focus-visible:outline-offset-4',
            tone === 'dark'
              ? 'text-white placeholder:text-white/50 focus-visible:outline-lime'
              : 'text-ink placeholder:text-ink/45 focus-visible:outline-ink',
          )}
          {...register('email')}
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            'grid size-11 shrink-0 place-items-center rounded-full transition hover:translate-x-0.5 disabled:opacity-50',
            tone === 'dark' ? 'bg-lime text-ink' : 'bg-ink text-white',
          )}
          aria-label="Join the mailing list"
        >
          <ArrowRight aria-hidden="true" className="size-5" />
        </button>
      </div>
      {errors.email ? (
        <p
          id={`${id}-error`}
          role="alert"
          className={cn(
            'mt-2 text-xs font-semibold',
            tone === 'dark' ? 'text-lime' : 'text-danger',
          )}
        >
          {errors.email.message}
        </p>
      ) : null}
      {!compact ? (
        <p
          className={cn(
            'mt-4 text-xs leading-5',
            tone === 'dark' ? 'text-white/50' : 'text-moss',
          )}
        >
          Demo only — the address stays in this browser tab.
        </p>
      ) : null}
    </form>
  );
}
