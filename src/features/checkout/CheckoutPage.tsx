import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Banknote,
  Bike,
  Clock,
  CreditCard,
  Lock,
  ShoppingBag,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import type { Order, PostalAddress } from '@/data/schema';
import { cn } from '@/lib/cn';
import { generateSlots, isZipInRadius } from '@/lib/hours';
import { makeOrderNumber, newId } from '@/lib/id';
import { computeTotals, formatMoney, percentTip, snapshotLines } from '@/lib/money';
import { MESSAGES } from '@/lib/messages';
import { checkoutSchema, type CheckoutForm } from '@/lib/validation';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { LinkButton } from '@/components/ui/LinkButton';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAccountStore } from '@/store/account';
import { useCartStore, flushCart } from '@/store/cart';
import {
  useCartDetails,
  useCurrentUser,
  useLocations,
  useSite,
} from '@/store/selectors';
import { useUIStore } from '@/store/ui';

const TIP_PRESETS = [0, 15, 18, 20];

export function CheckoutPage() {
  usePageMeta('Checkout', 'Review your order and choose delivery or pickup.', { noindex: true });
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const site = useSite();
  const locations = useLocations();
  const details = useCartDetails();
  const lines = useCartStore((state) => state.lines);
  const clearCart = useCartStore((state) => state.clear);
  const user = useCurrentUser();
  const orders = useAccountStore((state) => state.orders);
  const addOrder = useAccountStore((state) => state.addOrder);
  const pushToast = useUIStore((state) => state.pushToast);
  const [placing, setPlacing] = useState(false);
  const submitGuard = useRef(false);

  const deliveryLocations = useMemo(
    () => locations.filter((location) => location.deliveryEnabled),
    [locations],
  );
  const pickupLocations = useMemo(
    () => locations.filter((location) => location.pickupEnabled),
    [locations],
  );
  const deliveryLocation = deliveryLocations[0];
  const canDeliver = deliveryLocations.length > 0;
  const canPickup = pickupLocations.length > 0;
  const defaultAddress =
    user?.addresses.find((address) => address.isDefault) ?? user?.addresses[0];
  const initialFulfillment =
    searchParams.get('fulfillment') === 'pickup'
      ? canPickup
        ? 'pickup'
        : 'delivery'
      : canDeliver
        ? 'delivery'
        : 'pickup';

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    getValues,
    formState: { errors, submitCount },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    mode: 'onTouched',
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: '',
      fulfillment: initialFulfillment,
      line1: defaultAddress?.line1 ?? '',
      line2: defaultAddress?.line2 ?? '',
      city: defaultAddress?.city ?? 'Portland',
      state: defaultAddress?.state ?? 'OR',
      zip: defaultAddress?.zip ?? '',
      locationId:
        initialFulfillment === 'pickup'
          ? (pickupLocations[0]?.id ?? '')
          : (deliveryLocation?.id ?? ''),
      slotType: 'asap',
      slotAt: '',
      tipCents: 0,
      paymentMethod: 'cash',
      cardNumber: '',
      cardExpiry: '',
      cardCvc: '',
      note: '',
    },
  });

  const fulfillment = watch('fulfillment');
  const paymentMethod = watch('paymentMethod');
  const tipCents = watch('tipCents');
  const locationId = watch('locationId');
  const slotType = watch('slotType');

  const selectedLocation =
    fulfillment === 'pickup'
      ? pickupLocations.find((location) => location.id === locationId) ?? pickupLocations[0]
      : deliveryLocation;

  useEffect(() => {
    if (fulfillment === 'delivery') {
      if (!canDeliver) {
        if (canPickup) setValue('fulfillment', 'pickup');
        return;
      }
      setValue('locationId', deliveryLocation?.id ?? '');
      return;
    }
    if (!canPickup) {
      if (canDeliver) setValue('fulfillment', 'delivery');
      return;
    }
    if (!pickupLocations.some((location) => location.id === getValues('locationId'))) {
      setValue('locationId', pickupLocations[0]?.id ?? '');
    }
  }, [
    fulfillment,
    canDeliver,
    canPickup,
    deliveryLocation?.id,
    pickupLocations,
    setValue,
    getValues,
  ]);

  const slots = useMemo(() => {
    if (!selectedLocation) return [];
    return generateSlots(selectedLocation.hours, {
      prepMinutes: site.delivery.prepMinutes,
      deliveryMinutes: site.delivery.deliveryMinutes,
    });
  }, [selectedLocation, site.delivery.prepMinutes, site.delivery.deliveryMinutes]);

  const totals = useMemo(
    () =>
      computeTotals({
        lines,
        items: details.map((entry) => entry.item),
        fulfillment,
        delivery: site.delivery,
        tipCents,
      }),
    [lines, details, fulfillment, site.delivery, tipCents],
  );

  const unavailable = details.filter((entry) => !entry.item.available);
  const hasError = submitCount > 0 && Object.keys(errors).length > 0;
  const fulfillmentAvailable = fulfillment === 'pickup' ? canPickup : canDeliver;
  const canSubmit =
    details.length > 0 &&
    unavailable.length === 0 &&
    totals.minimumMet &&
    fulfillmentAvailable &&
    !placing;

  const fillSavedAddress = (id: string) => {
    const address = user?.addresses.find((entry) => entry.id === id);
    if (!address) return;
    setValue('line1', address.line1, { shouldValidate: true });
    setValue('line2', address.line2 ?? '', { shouldValidate: true });
    setValue('city', address.city, { shouldValidate: true });
    setValue('state', address.state, { shouldValidate: true });
    setValue('zip', address.zip, { shouldValidate: true });
  };

  const onSubmit = (values: CheckoutForm) => {
    if (submitGuard.current) return;
    submitGuard.current = true;
    setPlacing(true);

    try {
      if (details.length === 0) return;
      if (details.some((entry) => !entry.item.available)) {
        pushToast({ tone: 'error', message: MESSAGES.soldOut });
        return;
      }
      if (!totals.minimumMet) {
        pushToast({
          tone: 'error',
          message: MESSAGES.minOrder(
            formatMoney(site.delivery.minOrderCents - totals.subtotalCents),
          ),
        });
        return;
      }
      if (
        values.fulfillment === 'delivery' &&
        values.zip &&
        !isZipInRadius(values.zip, site.delivery.radiusZips)
      ) {
        setError('zip', { message: MESSAGES.zipOutOfRange(values.zip) });
        window.setTimeout(() => document.getElementById('zip')?.focus(), 0);
        return;
      }
      if (values.slotType === 'scheduled') {
        const at = values.slotAt ? new Date(values.slotAt) : null;
        if (!at || at.getTime() <= Date.now()) {
          setError('slotAt', { message: 'Choose a time in the future.' });
          window.setTimeout(() => document.getElementById('slotAt')?.focus(), 0);
          return;
        }
      }

      const now = new Date();
      const address: PostalAddress | undefined =
        values.fulfillment === 'delivery'
          ? {
              line1: values.line1?.trim() ?? '',
              line2: values.line2?.trim() || undefined,
              city: values.city?.trim() ?? '',
              state: (values.state ?? '').toUpperCase(),
              zip: values.zip?.trim() ?? '',
            }
          : undefined;

      const order: Order = {
        id: newId('order'),
        number: makeOrderNumber(now, orders.map((entry) => entry.number)),
        userId: user?.id,
        customer: {
          name: values.name.trim(),
          email: values.email.trim().toLowerCase(),
          phone: values.phone.trim(),
        },
        fulfillment: values.fulfillment,
        locationId:
          values.fulfillment === 'pickup'
            ? values.locationId
            : (deliveryLocation?.id ?? ''),
        address,
        slot: {
          type: values.slotType,
          at: values.slotType === 'scheduled' ? values.slotAt : undefined,
        },
        lines: snapshotLines(lines, details.map((entry) => entry.item)),
        totals: {
          subtotalCents: totals.subtotalCents,
          deliveryFeeCents: totals.deliveryFeeCents,
          taxCents: totals.taxCents,
          tipCents: totals.tipCents,
          totalCents: totals.totalCents,
        },
        status: 'received',
        statusHistory: [{ status: 'received', at: now.toISOString(), by: 'system' }],
        placedAt: now.toISOString(),
        note: values.note?.trim() || undefined,
        paymentMethod: values.paymentMethod,
      };

      if (!addOrder(order)) {
        pushToast({ tone: 'error', message: MESSAGES.quota });
        return;
      }

      clearCart();
      flushCart();
      pushToast({ tone: 'success', message: MESSAGES.orderPlaced });
      navigate(`/order/confirmation/${order.id}`, { replace: true });
    } finally {
      setPlacing(false);
      submitGuard.current = false;
    }
  };

  if (details.length === 0 && !placing) {
    return (
      <div className="bg-cream px-5 pb-24 pt-32 md:px-10 md:pt-40">
        <div className="mx-auto max-w-3xl">
          <EmptyState
            icon={<ShoppingBag aria-hidden="true" className="size-6" />}
            title="Your bag is empty"
            message="Add a dish or two before checking out. The menu is short, seasonal, and built for sharing."
            action={<LinkButton to="/menu">Browse the menu</LinkButton>}
          />
        </div>
      </div>
    );
  }

  const fieldError = (name: keyof CheckoutForm) => errors[name]?.message;
  const invalid = (name: keyof CheckoutForm) =>
    errors[name] ? { 'aria-invalid': true as const, 'aria-describedby': `${name}-error` } : {};

  return (
    <div className="bg-cream">
      <header className="bg-forest-800 px-5 pb-12 pt-32 text-cream md:px-10 md:pb-16 md:pt-40">
        <div className="mx-auto max-w-[1300px]">
          <p className="eyebrow text-lime">Checkout</p>
          <h1 className="mt-4 font-display text-[clamp(3rem,6vw,6rem)] leading-[.85] tracking-[-.045em]">
            Almost <span className="italic text-lime">dinner.</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-cream/60">
            This is a portfolio demo. No payment is taken, no card data is stored, and the
            kitchen is imaginary — but every screen is real.
          </p>
        </div>
      </header>

      <form
        onSubmit={handleSubmit(onSubmit, () => {
          window.setTimeout(() => {
            document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
          }, 0);
        })}
        noValidate
        className="px-5 py-12 md:px-10 md:py-16"
      >
        <div className="mx-auto grid max-w-[1300px] gap-10 lg:grid-cols-[1.35fr_.85fr]">
          <div className="space-y-10">
            {hasError ? (
              <div role="alert" className="rounded-2xl bg-danger/10 px-5 py-4 text-sm text-danger">
                Check the highlighted fields below. Your bag is still saved.
              </div>
            ) : null}

            <fieldset className="rounded-[1.75rem] border border-ink/10 bg-white/45 p-6 md:p-8">
              <legend className="px-2 font-display text-2xl tracking-tight">Contact</legend>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <Field label="Name" htmlFor="name" error={fieldError('name')} required>
                  <Input
                    id="name"
                    autoComplete="name"
                    placeholder="Jordan Lee"
                    {...invalid('name')}
                    {...register('name')}
                  />
                </Field>
                <Field label="Email" htmlFor="email" error={fieldError('email')} required>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    {...invalid('email')}
                    {...register('email')}
                  />
                </Field>
                <Field
                  label="Phone"
                  htmlFor="phone"
                  hint="For order updates only."
                  error={fieldError('phone')}
                  required
                  className="sm:col-span-2 sm:max-w-sm"
                >
                  <Input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="503-555-0123"
                    {...invalid('phone')}
                    {...register('phone')}
                  />
                </Field>
              </div>
            </fieldset>

            <fieldset className="rounded-[1.75rem] border border-ink/10 bg-white/45 p-6 md:p-8">
              <legend className="px-2 font-display text-2xl tracking-tight">Fulfillment</legend>
              {!canDeliver && !canPickup ? (
                <p
                  role="alert"
                  className="mt-4 rounded-2xl bg-warning/10 px-5 py-4 text-sm leading-6 text-warning"
                >
                  Online ordering is paused — no location is currently offering delivery or
                  pickup. Please check back soon.
                </p>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      { value: 'delivery', title: 'Delivery', note: 'About 45 minutes', Icon: Bike },
                      { value: 'pickup', title: 'Pickup', note: 'Ready in about 15', Icon: Store },
                    ] as const
                  )
                    .filter((option) => (option.value === 'delivery' ? canDeliver : canPickup))
                    .map(({ value, title, note, Icon }) => (
                      <label
                        key={value}
                        className={cn(
                          'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition',
                          fulfillment === value
                            ? 'border-ink bg-white shadow-sm'
                            : 'border-ink/10 bg-white/40 hover:border-ink/25',
                        )}
                      >
                        <input
                          type="radio"
                          value={value}
                          className="mt-1 size-4 accent-olive"
                          {...register('fulfillment')}
                        />
                        <span>
                          <span className="flex items-center gap-2 font-semibold">
                            <Icon aria-hidden="true" className="size-4" />
                            {title}
                          </span>
                          <span className="mt-1 block text-xs text-moss">{note}</span>
                        </span>
                      </label>
                    ))}
                </div>
              )}

              {!canDeliver && !canPickup ? null : fulfillment === 'delivery' ? (
                <div className="mt-7 space-y-5">
                  {user && user.addresses.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <label
                        htmlFor="saved-address"
                        className="text-[10px] font-bold uppercase tracking-[.16em] text-moss"
                      >
                        Saved addresses
                      </label>
                      <Select
                        id="saved-address"
                        defaultValue=""
                        onChange={(event) => fillSavedAddress(event.target.value)}
                        className="max-w-xs"
                      >
                        <option value="">Choose an address…</option>
                        {user.addresses.map((address) => (
                          <option key={address.id} value={address.id}>
                            {address.label} — {address.line1}
                          </option>
                        ))}
                      </Select>
                    </div>
                  ) : null}

                  <Field label="Street address" htmlFor="line1" error={fieldError('line1')} required>
                    <Input
                      id="line1"
                      autoComplete="address-line1"
                      placeholder="418 SE Ash Street"
                      {...invalid('line1')}
                      {...register('line1')}
                    />
                  </Field>
                  <Field label="Apartment, suite (optional)" htmlFor="line2">
                    <Input
                      id="line2"
                      autoComplete="address-line2"
                      placeholder="Apt 4"
                      {...register('line2')}
                    />
                  </Field>
                  <div className="grid gap-5 sm:grid-cols-[1.4fr_.5fr_.7fr]">
                    <Field label="City" htmlFor="city" error={fieldError('city')} required>
                      <Input
                        id="city"
                        autoComplete="address-level2"
                        {...invalid('city')}
                        {...register('city')}
                      />
                    </Field>
                    <Field label="State" htmlFor="state" error={fieldError('state')} required>
                      <Input
                        id="state"
                        autoComplete="address-level1"
                        maxLength={2}
                        {...invalid('state')}
                        {...register('state')}
                      />
                    </Field>
                    <Field label="ZIP" htmlFor="zip" error={fieldError('zip')} required>
                      <Input
                        id="zip"
                        autoComplete="postal-code"
                        inputMode="numeric"
                        maxLength={10}
                        {...invalid('zip')}
                        {...register('zip')}
                      />
                    </Field>
                  </div>
                  <p className="text-xs leading-5 text-moss">
                    Delivery ZIPs: {site.delivery.radiusZips.join(', ')}. Outside that?{' '}
                    {canPickup ? 'Choose pickup at checkout.' : 'Pickup is unavailable right now.'}
                  </p>
                </div>
              ) : (
                <div className="mt-7">
                  <Field
                    label="Pickup location"
                    htmlFor="locationId"
                    error={fieldError('locationId')}
                    required
                  >
                    <Select id="locationId" {...invalid('locationId')} {...register('locationId')}>
                      {pickupLocations.map((location) => (
                        <option key={location.id} value={location.id}>
                          {location.name} — {location.address.line1}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <p className="mt-3 text-xs leading-5 text-moss">
                    Pickup has no minimum order. We’ll have it ready at the counter.
                  </p>
                </div>
              )}
            </fieldset>

            <fieldset className="rounded-[1.75rem] border border-ink/10 bg-white/45 p-6 md:p-8">
              <legend className="px-2 font-display text-2xl tracking-tight">Timing</legend>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition',
                    slotType === 'asap'
                      ? 'border-ink bg-white shadow-sm'
                      : 'border-ink/10 bg-white/40 hover:border-ink/25',
                  )}
                >
                  <input
                    type="radio"
                    value="asap"
                    className="mt-1 size-4 accent-olive"
                    {...register('slotType')}
                  />
                  <span>
                    <span className="flex items-center gap-2 font-semibold">
                      <Clock aria-hidden="true" className="size-4" /> As soon as possible
                    </span>
                    <span className="mt-1 block text-xs text-moss">
                      About {site.delivery.prepMinutes + site.delivery.deliveryMinutes} minutes
                      for delivery
                    </span>
                  </span>
                </label>
                <label
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition',
                    slotType === 'scheduled'
                      ? 'border-ink bg-white shadow-sm'
                      : 'border-ink/10 bg-white/40 hover:border-ink/25',
                  )}
                >
                  <input
                    type="radio"
                    value="scheduled"
                    className="mt-1 size-4 accent-olive"
                    {...register('slotType')}
                  />
                  <span>
                    <span className="flex items-center gap-2 font-semibold">
                      <UtensilsCrossed aria-hidden="true" className="size-4" /> Schedule a time
                    </span>
                    <span className="mt-1 block text-xs text-moss">
                      Next seven open days, 15-minute slots
                    </span>
                  </span>
                </label>
              </div>

              {slotType === 'scheduled' ? (
                <Field
                  label="Choose a time"
                  htmlFor="slotAt"
                  error={fieldError('slotAt')}
                  required
                  className="mt-5 max-w-md"
                >
                  <Select id="slotAt" {...invalid('slotAt')} {...register('slotAt')}>
                    <option value="">Choose a time…</option>
                    {slots.map((slot) => (
                      <option key={slot.value} value={slot.value}>
                        {slot.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              ) : null}

              {!site.delivery.enforceHours ? (
                <p className="mt-4 text-xs leading-5 text-moss">
                  Demo note: online ordering stays open outside service hours. The real
                  restaurant would only offer times within opening hours.
                </p>
              ) : null}
            </fieldset>

            <fieldset className="rounded-[1.75rem] border border-ink/10 bg-white/45 p-6 md:p-8">
              <legend className="px-2 font-display text-2xl tracking-tight">Tip</legend>
              <div className="mt-4 flex flex-wrap gap-2">
                {TIP_PRESETS.map((percent) => {
                  const value = percent === 0 ? 0 : percentTip(totals.subtotalCents, percent);
                  return (
                    <button
                      key={percent}
                      type="button"
                      onClick={() => setValue('tipCents', value, { shouldValidate: true })}
                      aria-pressed={tipCents === value}
                      className={cn(
                        'rounded-full border px-4 py-2 text-[10px] font-bold uppercase tracking-[.14em] transition',
                        tipCents === value
                          ? 'border-olive bg-olive text-white'
                          : 'border-ink/15 text-moss hover:border-ink/35 hover:text-ink',
                      )}
                    >
                      {percent === 0 ? 'No tip' : `${percent}% · ${formatMoney(value)}`}
                    </button>
                  );
                })}
                <div className="flex items-center gap-2">
                  <label htmlFor="tipCents" className="text-[10px] font-bold uppercase tracking-[.14em] text-moss">
                    Custom ($)
                  </label>
                  <input
                    id="tipCents"
                    type="number"
                    min={0}
                    max={100}
                    step="0.01"
                    value={tipCents / 100}
                    aria-invalid={errors.tipCents ? true : undefined}
                    onChange={(event) => {
                      const dollars = Number(event.target.value);
                      setValue(
                        'tipCents',
                        Number.isFinite(dollars) ? Math.round(dollars * 100) : 0,
                        { shouldValidate: true },
                      );
                    }}
                    className="w-24 rounded-full border border-ink/15 bg-white/80 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              {errors.tipCents ? (
                <p role="alert" className="mt-2 text-xs font-semibold text-danger">
                  {errors.tipCents.message}
                </p>
              ) : null}
              <p className="mt-4 text-xs leading-5 text-moss">
                Tips go to the kitchen and floor team. This demo records the amount but charges
                nothing.
              </p>
            </fieldset>

            <fieldset className="rounded-[1.75rem] border border-ink/10 bg-white/45 p-6 md:p-8">
              <legend className="px-2 font-display text-2xl tracking-tight">Payment</legend>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition',
                    paymentMethod === 'cash'
                      ? 'border-ink bg-white shadow-sm'
                      : 'border-ink/10 bg-white/40 hover:border-ink/25',
                  )}
                >
                  <input
                    type="radio"
                    value="cash"
                    className="mt-1 size-4 accent-olive"
                    {...register('paymentMethod')}
                  />
                  <span>
                    <span className="flex items-center gap-2 font-semibold">
                      <Banknote aria-hidden="true" className="size-4" /> Pay on{' '}
                      {fulfillment === 'pickup' ? 'pickup' : 'delivery'}
                    </span>
                    <span className="mt-1 block text-xs text-moss">
                      Cash or card at the door. No card details needed.
                    </span>
                  </span>
                </label>
                <label
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition',
                    paymentMethod === 'demo-card'
                      ? 'border-ink bg-white shadow-sm'
                      : 'border-ink/10 bg-white/40 hover:border-ink/25',
                  )}
                >
                  <input
                    type="radio"
                    value="demo-card"
                    className="mt-1 size-4 accent-olive"
                    {...register('paymentMethod')}
                  />
                  <span>
                    <span className="flex items-center gap-2 font-semibold">
                      <CreditCard aria-hidden="true" className="size-4" /> Demo card
                    </span>
                    <span className="mt-1 block text-xs text-moss">
                      Validated in the browser. Never saved or sent anywhere.
                    </span>
                  </span>
                </label>
              </div>

              {paymentMethod === 'demo-card' ? (
                <div className="mt-6 space-y-5 rounded-2xl border border-ink/10 bg-cream/60 p-5">
                  <p className="flex items-center gap-2 text-xs font-semibold text-olive">
                    <Lock aria-hidden="true" className="size-3.5" />
                    Demo only — do not enter a real card number.
                  </p>
                  <Field label="Card number" htmlFor="cardNumber" error={fieldError('cardNumber')}>
                    <Input
                      id="cardNumber"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="4242 4242 4242 4242"
                      maxLength={19}
                      {...invalid('cardNumber')}
                      {...register('cardNumber')}
                    />
                  </Field>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Expiry" htmlFor="cardExpiry" error={fieldError('cardExpiry')}>
                      <Input
                        id="cardExpiry"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        placeholder="MM/YY"
                        maxLength={5}
                        {...invalid('cardExpiry')}
                        {...register('cardExpiry')}
                      />
                    </Field>
                    <Field label="CVC" htmlFor="cardCvc" error={fieldError('cardCvc')}>
                      <Input
                        id="cardCvc"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        placeholder="123"
                        maxLength={4}
                        {...invalid('cardCvc')}
                        {...register('cardCvc')}
                      />
                    </Field>
                  </div>
                </div>
              ) : null}
            </fieldset>

            <fieldset className="rounded-[1.75rem] border border-ink/10 bg-white/45 p-6 md:p-8">
              <legend className="px-2 font-display text-2xl tracking-tight">Notes</legend>
              <Field
                label="Anything the kitchen should know?"
                htmlFor="note"
                hint="Allergies, buzzer instructions, a birthday. 300 characters."
                error={fieldError('note')}
                className="mt-4"
              >
                <Textarea
                  id="note"
                  placeholder="Leave at the door, please."
                  {...invalid('note')}
                  {...register('note')}
                />
              </Field>
            </fieldset>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[1.75rem] border border-ink/10 bg-white/60 p-6 md:p-7">
              <h2 className="font-display text-3xl tracking-tight">Your order</h2>

              <ul className="mt-5 divide-y divide-ink/10">
                {details.map(({ line, item, lineTotalCents }) => (
                  <li key={line.itemId} className="flex justify-between gap-4 py-3 text-sm">
                    <span>
                      <span className="font-semibold">
                        {line.qty} × {item.name}
                      </span>
                      {!item.available ? (
                        <span className="mt-1 block text-xs font-bold uppercase tracking-[.1em] text-danger">
                          Sold out
                        </span>
                      ) : null}
                    </span>
                    <span className="shrink-0 font-semibold">{formatMoney(lineTotalCents)}</span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-moss">Subtotal</dt>
                  <dd>{formatMoney(totals.subtotalCents)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-moss">
                    {fulfillment === 'pickup' ? 'Pickup' : 'Delivery'}
                  </dt>
                  <dd>
                    {totals.deliveryFeeCents === 0
                      ? 'Free'
                      : formatMoney(totals.deliveryFeeCents)}
                  </dd>
                </div>
                {totals.taxCents > 0 ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-moss">Tax</dt>
                    <dd>{formatMoney(totals.taxCents)}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4">
                  <dt className="text-moss">Tip</dt>
                  <dd>{formatMoney(totals.tipCents)}</dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-ink/10 pt-3 text-lg font-bold">
                  <dt>Total</dt>
                  <dd>{formatMoney(totals.totalCents)}</dd>
                </div>
              </dl>

              {!totals.minimumMet ? (
                <p className="mt-4 rounded-xl bg-warning/10 px-4 py-3 text-xs font-semibold leading-5 text-warning">
                  {MESSAGES.minOrder(
                    formatMoney(site.delivery.minOrderCents - totals.subtotalCents),
                  )}
                </p>
              ) : null}
              {unavailable.length > 0 ? (
                <p className="mt-4 rounded-xl bg-danger/10 px-4 py-3 text-xs font-semibold leading-5 text-danger">
                  Remove sold-out dishes before placing this order.
                </p>
              ) : null}

              <Button
                type="submit"
                size="lg"
                className="mt-6 w-full"
                loading={placing}
                disabled={!canSubmit}
              >
                Place order · {formatMoney(totals.totalCents)}
              </Button>
              <p className="mt-3 text-center text-[10px] leading-5 text-moss">
                Demo checkout — no charge, no real delivery. Card fields stay in this page’s
                memory only.
              </p>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
}
