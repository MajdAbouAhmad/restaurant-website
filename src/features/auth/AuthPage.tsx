import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff, KeyRound, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { cn } from '@/lib/cn';
import { MESSAGES } from '@/lib/messages';
import { safeRedirect } from '@/lib/navigation';
import {
  loginSchema,
  registerSchema,
  type LoginForm,
  type RegisterForm,
} from '@/lib/validation';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAccountStore } from '@/store/account';
import { useUIStore } from '@/store/ui';

function PasswordToggle({
  visible,
  onToggle,
}: {
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-moss transition hover:bg-ink/5 hover:text-ink"
      aria-label={visible ? 'Hide password' : 'Show password'}
    >
      {visible ? (
        <EyeOff aria-hidden="true" className="size-4" />
      ) : (
        <Eye aria-hidden="true" className="size-4" />
      )}
    </button>
  );
}

function DemoCredentials() {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white/60 p-5 text-sm leading-6">
      <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.18em] text-olive">
        <KeyRound aria-hidden="true" className="size-3.5" />
        Demo accounts
      </p>
      <dl className="mt-4 space-y-3">
        <div>
          <dt className="font-semibold text-ink">Customer</dt>
          <dd className="text-moss">demo@onemorebite.com · Demo1234!</dd>
        </div>
        <div>
          <dt className="font-semibold text-ink">Owner</dt>
          <dd className="text-moss">owner@onemorebite.com · Owner1234!</dd>
        </div>
      </dl>
      <p className="mt-4 text-xs leading-5 text-moss">
        Demo-only auth: passwords are hashed in this tab, but anyone with devtools can read the
        data. Never reuse a real password.
      </p>
    </div>
  );
}

function LoginForm({ onSwitch, disabled }: { onSwitch: () => void; disabled?: boolean }) {
  const login = useAccountStore((state) => state.login);
  const pushToast = useUIStore((state) => state.pushToast);
  const navigate = useNavigate();
  const location = useLocation();
  const [show, setShow] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginForm) => {
    setFormError(null);
    try {
      const result = await login(values.email, values.password);
      if (!result.ok) {
        setFormError(result.error ?? MESSAGES.wrongLogin);
        return;
      }
      const user = useAccountStore.getState().currentUser();
      const fallback = user?.role === 'owner' ? '/admin' : '/account';
      const from = (location.state as { from?: string } | null)?.from;
      pushToast({ tone: 'success', message: `Welcome back, ${user?.name ?? 'friend'}.` });
      navigate(safeRedirect(from, fallback), { replace: true });
    } catch {
      setFormError(
        'Sign-in needs Web Crypto, which this browser only exposes over HTTPS or localhost.',
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {formError ? (
        <div role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">
          {formError}
        </div>
      ) : null}
      <Field label="Email" htmlFor="login-email" error={errors.email?.message} required>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={errors.email ? true : undefined}
          {...register('email')}
        />
      </Field>
      <Field label="Password" htmlFor="login-password" error={errors.password?.message} required>
        <div className="relative">
          <Input
            id="login-password"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Your password"
            className="pr-12"
            aria-invalid={errors.password ? true : undefined}
            {...register('password')}
          />
          <PasswordToggle visible={show} onToggle={() => setShow((value) => !value)} />
        </div>
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={isSubmitting} disabled={disabled}>
        Sign in
        <ArrowRight aria-hidden="true" className="size-4" />
      </Button>
      <p className="text-center text-xs text-moss">
        New here?{' '}
        <button type="button" onClick={onSwitch} className="font-semibold text-olive underline underline-offset-4">
          Create an account
        </button>
      </p>
      <p className="text-center text-[11px] leading-5 text-moss">
        Want to test the owner tools? Sign in with the owner account above.
      </p>
    </form>
  );
}

function RegisterForm({ onSwitch, disabled }: { onSwitch: () => void; disabled?: boolean }) {
  const signUp = useAccountStore((state) => state.register);
  const pushToast = useUIStore((state) => state.pushToast);
  const navigate = useNavigate();
  const location = useLocation();
  const [show, setShow] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirm: '' },
  });

  const password = watch('password');
  const checks = [
    { label: '8 characters or more', ok: password.length >= 8 },
    { label: 'Contains a letter', ok: /[A-Za-z]/.test(password) },
    { label: 'Contains a number', ok: /\d/.test(password) },
  ];

  const onSubmit = async (values: RegisterForm) => {
    setFormError(null);
    try {
      const result = await signUp(values.name, values.email, values.password);
      if (!result.ok) {
        setFormError(result.error ?? 'Could not create that account.');
        return;
      }
      const from = (location.state as { from?: string } | null)?.from;
      pushToast({ tone: 'success', message: 'Account created. Welcome to the table.' });
      navigate(safeRedirect(from, '/account'), { replace: true });
    } catch {
      setFormError(
        'Account creation needs Web Crypto, which this browser only exposes over HTTPS or localhost.',
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {formError ? (
        <div role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">
          {formError}
        </div>
      ) : null}
      <Field label="Name" htmlFor="register-name" error={errors.name?.message} required>
        <Input
          id="register-name"
          autoComplete="name"
          placeholder="Jordan Lee"
          aria-invalid={errors.name ? true : undefined}
          {...register('name')}
        />
      </Field>
      <Field label="Email" htmlFor="register-email" error={errors.email?.message} required>
        <Input
          id="register-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={errors.email ? true : undefined}
          {...register('email')}
        />
      </Field>
      <Field
        label="Password"
        htmlFor="register-password"
        error={errors.password?.message}
        hint="At least 8 characters with a letter and a number."
        required
      >
        <div className="relative">
          <Input
            id="register-password"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Choose a password"
            className="pr-12"
            aria-invalid={errors.password ? true : undefined}
            {...register('password')}
          />
          <PasswordToggle visible={show} onToggle={() => setShow((value) => !value)} />
        </div>
      </Field>
      <ul className="grid gap-1.5 text-xs" aria-label="Password requirements">
        {checks.map((check) => (
          <li
            key={check.label}
            className={cn('flex items-center gap-2', check.ok ? 'text-success' : 'text-moss')}
          >
            <span
              aria-hidden="true"
              className={cn(
                'grid size-4 place-items-center rounded-full border text-[9px]',
                check.ok ? 'border-success bg-success text-white' : 'border-ink/20',
              )}
            >
              {check.ok ? '✓' : ''}
            </span>
            {check.label}
          </li>
        ))}
      </ul>
      <Field
        label="Confirm password"
        htmlFor="register-confirm"
        error={errors.confirm?.message}
        required
      >
        <Input
          id="register-confirm"
          type={show ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Repeat the password"
          aria-invalid={errors.confirm ? true : undefined}
          {...register('confirm')}
        />
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={isSubmitting} disabled={disabled}>
        Create account
        <ArrowRight aria-hidden="true" className="size-4" />
      </Button>
      <p className="text-center text-xs text-moss">
        Already have an account?{' '}
        <button type="button" onClick={onSwitch} className="font-semibold text-olive underline underline-offset-4">
          Sign in
        </button>
      </p>
    </form>
  );
}

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  usePageMeta(
    mode === 'login' ? 'Sign in' : 'Create account',
    'Sign in to track orders, save addresses, and manage your One More Bite account.',
    { noindex: true },
  );
  const navigate = useNavigate();
  const cryptoReady = typeof globalThis.crypto?.subtle !== 'undefined';
  const switchMode = () => navigate(mode === 'login' ? '/register' : '/login');

  return (
    <div className="bg-cream">
      <div className="mx-auto grid min-h-[80vh] max-w-[1300px] gap-10 px-5 pb-24 pt-32 md:px-10 md:pt-40 lg:grid-cols-[1fr_.9fr] lg:gap-20">
        <div className="max-w-md">
          <p className="eyebrow text-olive">{mode === 'login' ? 'Welcome back' : 'Join the table'}</p>
          <h1 className="mt-4 font-display text-[clamp(3rem,6vw,5rem)] leading-[.85] tracking-[-.045em]">
            {mode === 'login' ? (
              <>
                Your table is <span className="italic text-olive">waiting.</span>
              </>
            ) : (
              <>
                One more <span className="italic text-olive">regular.</span>
              </>
            )}
          </h1>
          <p className="mt-5 text-sm leading-7 text-moss">
            {mode === 'login'
              ? 'Sign in to reorder favorites, keep your addresses handy, and follow tonight’s order.'
              : 'Create a demo account to save addresses and keep your order history in this tab.'}
          </p>

          {!cryptoReady ? (
            <div className="mt-6 flex gap-3 rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm leading-6 text-warning">
              <ShieldAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
              <p>
                Secure sign-in needs Web Crypto, which browsers only expose over HTTPS or on
                localhost. Open this demo from one of those origins to sign in.
              </p>
            </div>
          ) : null}

          <div className="mt-8">
            {mode === 'login' ? (
              <LoginForm onSwitch={switchMode} disabled={!cryptoReady} />
            ) : (
              <RegisterForm onSwitch={switchMode} disabled={!cryptoReady} />
            )}
          </div>
          <p className="mt-8 text-xs leading-5 text-moss">
            By continuing you agree this is a portfolio demo. No real account, order, or
            payment exists. See <Link to="/about" className="underline underline-offset-2">our story</Link>{' '}
            for the real restaurant fiction.
          </p>
        </div>

        <aside className="self-start lg:pt-16">
          <DemoCredentials />
          <div className="mt-5 rounded-2xl bg-forest-700 p-6 text-cream">
            <p className="eyebrow text-lime">Why sign in?</p>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-cream/75">
              <li>• Keep order history and reorder in a click.</li>
              <li>• Save delivery addresses for faster checkout.</li>
              <li>• Owners get the CMS, dashboard, and menu tools.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
