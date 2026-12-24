import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { MESSAGES } from '@/lib/messages';
import { profileFormSchema, type ProfileForm } from '@/lib/validation';
import { useAccountStore } from '@/store/account';
import { useCurrentUser } from '@/store/selectors';
import { useUIStore } from '@/store/ui';

const passwordSchema = z
  .object({
    current: z.string().min(1, 'Enter your current password.'),
    next: z
      .string()
      .min(8, 'Use at least 8 characters with a letter and a number.')
      .max(72, 'Use 72 characters or fewer.')
      .regex(/[A-Za-z]/, 'Use at least 8 characters with a letter and a number.')
      .regex(/\d/, 'Use at least 8 characters with a letter and a number.'),
    confirm: z.string().min(1, 'Confirm the new password.'),
  })
  .refine((data) => data.next === data.confirm, {
    path: ['confirm'],
    message: "Passwords don't match.",
  });

type PasswordForm = z.infer<typeof passwordSchema>;

export function AccountProfilePage() {
  const user = useCurrentUser();
  const updateProfile = useAccountStore((state) => state.updateProfile);
  const changePassword = useAccountStore((state) => state.changePassword);
  const pushToast = useUIStore((state) => state.pushToast);

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '' },
  });
  const passwordForm = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current: '', next: '', confirm: '' },
  });

  const { id: userId, name: userName, email: userEmail } = user ?? {};

  useEffect(() => {
    if (!userId) return;
    profileForm.reset({ name: userName ?? '', email: userEmail ?? '' });
  }, [userId, userName, userEmail, profileForm]);

  const saveProfile = (values: ProfileForm) => {
    const result = updateProfile(values.name, values.email);
    if (result.ok) {
      pushToast({ tone: 'success', message: MESSAGES.profileSaved });
    } else {
      pushToast({ tone: 'error', message: result.error ?? MESSAGES.quota });
    }
  };

  const savePassword = async (values: PasswordForm) => {
    const result = await changePassword(values.current, values.next);
    if (result.ok) {
      pushToast({ tone: 'success', message: MESSAGES.passwordChanged });
      passwordForm.reset();
    } else {
      passwordForm.setError('current', {
        message: result.error ?? 'Could not update the password.',
      });
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-[1.75rem] border border-ink/10 bg-white/55 p-6 md:p-8">
        <h2 className="font-display text-3xl tracking-tight">Profile</h2>
        <p className="mt-2 text-sm text-moss">This name appears on your orders and greeting.</p>
        <form
          onSubmit={profileForm.handleSubmit(saveProfile)}
          className="mt-6 space-y-5"
          noValidate
        >
          <Field
            label="Name"
            htmlFor="profile-name"
            error={profileForm.formState.errors.name?.message}
            required
          >
            <Input
              id="profile-name"
              autoComplete="name"
              {...profileForm.register('name')}
            />
          </Field>
          <Field
            label="Email"
            htmlFor="profile-email"
            error={profileForm.formState.errors.email?.message}
            required
          >
            <Input
              id="profile-email"
              type="email"
              autoComplete="email"
              {...profileForm.register('email')}
            />
          </Field>
          <Button type="submit" loading={profileForm.formState.isSubmitting}>
            Save profile
          </Button>
        </form>
      </section>

      <section className="rounded-[1.75rem] border border-ink/10 bg-white/55 p-6 md:p-8">
        <h2 className="font-display text-3xl tracking-tight">Password</h2>
        <p className="mt-2 text-sm text-moss">
          Demo auth hashes your password in this tab. Never reuse a real one.
        </p>
        <form
          onSubmit={passwordForm.handleSubmit(savePassword)}
          className="mt-6 space-y-5"
          noValidate
        >
          <Field
            label="Current password"
            htmlFor="current-password"
            error={passwordForm.formState.errors.current?.message}
            required
          >
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              {...passwordForm.register('current')}
            />
          </Field>
          <Field
            label="New password"
            htmlFor="new-password"
            error={passwordForm.formState.errors.next?.message}
            hint="At least 8 characters with a letter and a number."
            required
          >
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              {...passwordForm.register('next')}
            />
          </Field>
          <Field
            label="Confirm new password"
            htmlFor="confirm-password"
            error={passwordForm.formState.errors.confirm?.message}
            required
          >
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              {...passwordForm.register('confirm')}
            />
          </Field>
          <Button type="submit" loading={passwordForm.formState.isSubmitting}>
            Update password
          </Button>
        </form>
      </section>
    </div>
  );
}
