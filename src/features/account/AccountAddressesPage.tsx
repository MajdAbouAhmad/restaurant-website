import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import type { Address } from '@/data/schema';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Checkbox, Field, Input } from '@/components/ui/Field';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { MESSAGES } from '@/lib/messages';
import { addressFormSchema, type AddressForm } from '@/lib/validation';
import { useAccountStore } from '@/store/account';
import { useCurrentUser } from '@/store/selectors';
import { useUIStore } from '@/store/ui';

const blank: AddressForm = {
  label: 'Home',
  line1: '',
  line2: '',
  city: 'Portland',
  state: 'OR',
  zip: '',
  isDefault: false,
};

export function AccountAddressesPage() {
  const user = useCurrentUser();
  const addAddress = useAccountStore((state) => state.addAddress);
  const updateAddress = useAccountStore((state) => state.updateAddress);
  const removeAddress = useAccountStore((state) => state.removeAddress);
  const pushToast = useUIStore((state) => state.pushToast);
  const [editing, setEditing] = useState<Address | null>(null);
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState<Address | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddressForm>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: blank,
  });

  useEffect(() => {
    if (!open) return;
    reset(
      editing
        ? {
            label: editing.label,
            line1: editing.line1,
            line2: editing.line2 ?? '',
            city: editing.city,
            state: editing.state,
            zip: editing.zip,
            isDefault: editing.isDefault,
          }
        : { ...blank, isDefault: (user?.addresses.length ?? 0) === 0 },
    );
  }, [open, editing, reset, user?.addresses.length]);

  const startAdd = () => {
    setEditing(null);
    setOpen(true);
  };

  const startEdit = (address: Address) => {
    setEditing(address);
    setOpen(true);
  };

  const onSubmit = (values: AddressForm) => {
    const result = editing
      ? updateAddress({
          ...editing,
          label: values.label,
          line1: values.line1,
          line2: values.line2 || undefined,
          city: values.city,
          state: values.state.toUpperCase(),
          zip: values.zip,
          isDefault: values.isDefault,
        })
      : addAddress({
          label: values.label,
          line1: values.line1,
          line2: values.line2 || undefined,
          city: values.city,
          state: values.state.toUpperCase(),
          zip: values.zip,
          isDefault: values.isDefault,
        });
    if (result.ok) {
      pushToast({ tone: 'success', message: editing ? MESSAGES.saved : MESSAGES.addressSaved });
      setOpen(false);
      setEditing(null);
    } else {
      pushToast({ tone: 'error', message: result.error ?? MESSAGES.quota });
    }
  };

  const addresses = user?.addresses ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl tracking-tight">Addresses</h2>
          <p className="mt-2 text-sm text-moss">
            Save up to six. The default address is prefilled at checkout.
          </p>
        </div>
        <Button
          onClick={startAdd}
          disabled={addresses.length >= 6}
          icon={<Plus aria-hidden="true" className="size-4" />}
        >
          Add address
        </Button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin aria-hidden="true" className="size-6" />}
          title="No addresses saved"
          message="Add a home or work address to speed up delivery checkout."
          action={<Button onClick={startAdd}>Add your first address</Button>}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <li
              key={address.id}
              className="flex flex-col justify-between rounded-[1.5rem] border border-ink/10 bg-white/55 p-5 md:p-6"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-2xl tracking-tight">{address.label}</h3>
                  {address.isDefault ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2 py-0.5 text-[9px] font-bold uppercase tracking-[.12em] text-ink">
                      <Star aria-hidden="true" className="size-2.5 fill-current" />
                      Default
                    </span>
                  ) : null}
                </div>
                <address className="mt-3 text-sm not-italic leading-6 text-moss">
                  {address.line1}
                  {address.line2 ? (
                    <>
                      <br />
                      {address.line2}
                    </>
                  ) : null}
                  <br />
                  {address.city}, {address.state} {address.zip}
                </address>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-4">
                <button
                  type="button"
                  onClick={() => startEdit(address)}
                  className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-ink underline underline-offset-4"
                >
                  <Pencil aria-hidden="true" className="size-3.5" /> Edit
                </button>
                {!address.isDefault ? (
                  <button
                    type="button"
                    onClick={() => {
                      const result = updateAddress({ ...address, isDefault: true });
                      if (result.ok) {
                        pushToast({ tone: 'success', message: 'Default address updated.' });
                      }
                    }}
                    className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-moss hover:text-ink"
                  >
                    <Star aria-hidden="true" className="size-3.5" /> Make default
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setDeleting(address)}
                  className="ml-auto inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-moss hover:text-danger"
                >
                  <Trash2 aria-hidden="true" className="size-3.5" /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {addresses.length >= 6 ? (
        <p className="text-xs text-moss">Six saved addresses is the demo limit.</p>
      ) : null}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit address' : 'Add an address'}
        size="md"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <Field label="Label" htmlFor="address-label" error={errors.label?.message} required>
            <Input id="address-label" placeholder="Home" {...register('label')} />
          </Field>
          <Field label="Street address" htmlFor="address-line1" error={errors.line1?.message} required>
            <Input
              id="address-line1"
              autoComplete="address-line1"
              placeholder="418 SE Ash Street"
              {...register('line1')}
            />
          </Field>
          <Field label="Apartment, suite (optional)" htmlFor="address-line2">
            <Input id="address-line2" autoComplete="address-line2" {...register('line2')} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-[1.4fr_.5fr_.7fr]">
            <Field label="City" htmlFor="address-city" error={errors.city?.message} required>
              <Input id="address-city" autoComplete="address-level2" {...register('city')} />
            </Field>
            <Field label="State" htmlFor="address-state" error={errors.state?.message} required>
              <Input
                id="address-state"
                autoComplete="address-level1"
                maxLength={2}
                {...register('state')}
              />
            </Field>
            <Field label="ZIP" htmlFor="address-zip" error={errors.zip?.message} required>
              <Input
                id="address-zip"
                autoComplete="postal-code"
                inputMode="numeric"
                maxLength={10}
                {...register('zip')}
              />
            </Field>
          </div>
          <Checkbox
            label="Use as my default address"
            description="Checkout will start with this address."
            {...register('isDefault')}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {editing ? 'Save address' : 'Add address'}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this address?"
        message={
          deleting
            ? `${deleting.label} — ${deleting.line1}, ${deleting.city}. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete address"
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            removeAddress(deleting.id);
            pushToast({ tone: 'success', message: MESSAGES.addressRemoved });
          }
          setDeleting(null);
        }}
      />
    </div>
  );
}
