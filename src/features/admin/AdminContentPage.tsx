import { useEffect, useMemo, useRef, useState } from 'react';
import { useBlocker } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Clock,
  Image as ImageIcon,
  MapPin,
  Pencil,
  Plus,
  Save,
  Trash2,
  Truck,
} from 'lucide-react';
import { locationSchema, type DeliveryConfig, type Location, type WeekHours } from '@/data/schema';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dialog } from '@/components/ui/Dialog';
import { Checkbox, Field, Input, Textarea } from '@/components/ui/Field';
import { formatMoney } from '@/lib/money';
import { MESSAGES } from '@/lib/messages';
import { deliveryFormSchema, contentFormSchema, type ContentForm } from '@/lib/validation';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useCatalogStore } from '@/store/catalog';
import { useLocations, useSite } from '@/store/selectors';
import { useUIStore } from '@/store/ui';
import { WeekHoursEditor } from './content/WeekHoursEditor';
import { LocationEditorDialog } from './content/LocationEditorDialog';

interface DeliveryDraft {
  fee: string;
  freeOver: string;
  minOrder: string;
  taxRate: string;
  prepMinutes: string;
  deliveryMinutes: string;
  radiusZips: string;
  enforceHours: boolean;
}

function deliveryDraft(delivery: DeliveryConfig): DeliveryDraft {
  return {
    fee: (delivery.feeCents / 100).toFixed(2),
    freeOver: (delivery.freeOverCents / 100).toFixed(2),
    minOrder: (delivery.minOrderCents / 100).toFixed(2),
    taxRate: (delivery.taxRateBps / 100).toFixed(2),
    prepMinutes: String(delivery.prepMinutes),
    deliveryMinutes: String(delivery.deliveryMinutes),
    radiusZips: delivery.radiusZips.join(', '),
    enforceHours: delivery.enforceHours,
  };
}

function parseZips(value: string): string[] | null {
  const parts = value
    .split(/[\s,]+/)
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (parts.length === 0) return null;
  const unique = Array.from(new Set(parts.map((zip) => zip.slice(0, 5))));
  if (!unique.every((zip) => /^\d{5}$/.test(zip))) return null;
  return unique;
}

export function AdminContentPage() {
  usePageMeta('Site content', 'Edit the words, hours, delivery settings, and locations.', {
    noindex: true,
  });
  const site = useSite();
  const savedLocations = useLocations();
  const saveCatalog = useCatalogStore((state) => state.save);
  const pushToast = useUIStore((state) => state.pushToast);

  const [brandName, setBrandName] = useState(site.brand.name);
  const [brandTagline, setBrandTagline] = useState(site.brand.tagline);
  const [hours, setHours] = useState<WeekHours>(site.hours);
  const [delivery, setDelivery] = useState<DeliveryDraft>(() => deliveryDraft(site.delivery));
  const [deliveryErrors, setDeliveryErrors] = useState<Record<string, string>>({});
  const [hoursError, setHoursError] = useState<string | undefined>();
  const [locations, setLocations] = useState<Location[]>(savedLocations);
  const [locationOpen, setLocationOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [deletingLocation, setDeletingLocation] = useState<Location | null>(null);
  const [discardOpen, setDiscardOpen] = useState(false);
  const allowLeave = useRef(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ContentForm>({
    resolver: zodResolver(contentFormSchema),
    mode: 'onTouched',
    defaultValues: {
      heroEyebrow: site.hero.eyebrow,
      heroTitle: site.hero.title,
      heroAccent: site.hero.titleAccent,
      heroSubtitle: site.hero.subtitle,
      announcementEnabled: site.announcement.enabled,
      announcementText: site.announcement.text,
      announcementHref: site.announcement.href ?? '',
      storyTitle: site.story.title,
      storyAccent: site.story.titleAccent,
      storyBody: site.story.body.join('\n\n'),
      chefName: site.story.chefName,
      chefTitle: site.story.chefTitle,
      chefBio: site.story.chefBio,
      contactEmail: site.contact.email,
      contactPhone: site.contact.phone,
      instagram: site.social.instagram ?? '',
      facebook: site.social.facebook ?? '',
      newsletterHeading: site.newsletter.heading,
      newsletterBlurb: site.newsletter.blurb,
    },
  });

  const baseline = useMemo(
    () => ({
      brandName: site.brand.name,
      brandTagline: site.brand.tagline,
      hours: JSON.stringify(site.hours),
      delivery: JSON.stringify(deliveryDraft(site.delivery)),
      locations: JSON.stringify(savedLocations),
    }),
    [site, savedLocations],
  );

  const localDirty =
    brandName !== baseline.brandName ||
    brandTagline !== baseline.brandTagline ||
    JSON.stringify(hours) !== baseline.hours ||
    JSON.stringify(delivery) !== baseline.delivery ||
    JSON.stringify(locations) !== baseline.locations;

  const dirty = isDirty || localDirty;
  // Checkout needs at least one place to deliver from and one to collect from.
  const locationsProblem = !locations.some((location) => location.deliveryEnabled)
    ? 'At least one location must offer delivery.'
    : !locations.some((location) => location.pickupEnabled)
      ? 'At least one location must offer pickup.'
      : null;

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty &&
      !allowLeave.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (blocker.state === 'blocked') setDiscardOpen(true);
  }, [blocker.state]);

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (!dirty || allowLeave.current) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const updateDelivery = (patch: Partial<DeliveryDraft>) =>
    setDelivery((value) => ({ ...value, ...patch }));

  const onSubmit = (values: ContentForm) => {
    const nextErrors: Record<string, string> = {};
    const candidate = {
      fee: Number(delivery.fee),
      freeOver: Number(delivery.freeOver),
      minOrder: Number(delivery.minOrder),
      taxRate: Number(delivery.taxRate),
      prepMinutes: Number(delivery.prepMinutes),
      deliveryMinutes: Number(delivery.deliveryMinutes),
      radiusZips: delivery.radiusZips,
      enforceHours: delivery.enforceHours,
    };
    const parsed = deliveryFormSchema.safeParse(candidate);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        nextErrors[String(issue.path[0] ?? 'form')] = issue.message;
      }
    }
    const zips = parseZips(delivery.radiusZips);
    if (!zips) nextErrors.radiusZips = 'Use 5-digit ZIP codes separated by commas.';
    setDeliveryErrors(nextErrors);

    let hoursProblem: string | undefined;
    for (const entry of Object.values(hours)) {
      if (entry.open && entry.close && entry.open === entry.close) {
        hoursProblem = 'A day cannot open and close at the same time.';
      }
    }
    setHoursError(hoursProblem);

    if (Object.keys(nextErrors).length > 0 || hoursProblem || !zips) return;
    if (locationsProblem) {
      pushToast({ tone: 'error', message: locationsProblem });
      return;
    }

    const nextSite = {
      ...site,
      brand: { ...site.brand, name: brandName.trim(), tagline: brandTagline.trim() },
      hero: {
        ...site.hero,
        eyebrow: values.heroEyebrow.trim(),
        title: values.heroTitle.trim(),
        titleAccent: values.heroAccent.trim(),
        subtitle: values.heroSubtitle.trim(),
      },
      announcement: {
        ...site.announcement,
        enabled: values.announcementEnabled,
        text: values.announcementText?.trim() ?? '',
        href: values.announcementHref?.trim() || undefined,
      },
      story: {
        ...site.story,
        title: values.storyTitle.trim(),
        titleAccent: values.storyAccent.trim(),
        body: values.storyBody
          .split(/\n{2,}/)
          .map((paragraph) => paragraph.trim())
          .filter(Boolean),
        chefName: values.chefName.trim(),
        chefTitle: values.chefTitle.trim(),
        chefBio: values.chefBio?.trim() ?? '',
      },
      delivery: {
        feeCents: Math.round(candidate.fee * 100),
        freeOverCents: Math.round(candidate.freeOver * 100),
        minOrderCents: Math.round(candidate.minOrder * 100),
        taxRateBps: Math.round(candidate.taxRate * 100),
        prepMinutes: candidate.prepMinutes,
        deliveryMinutes: candidate.deliveryMinutes,
        radiusZips: zips,
        enforceHours: candidate.enforceHours,
      },
      hours,
      contact: {
        email: values.contactEmail.trim(),
        phone: values.contactPhone.trim(),
      },
      social: {
        ...site.social,
        instagram: values.instagram?.trim() || undefined,
        facebook: values.facebook?.trim() || undefined,
      },
      newsletter: {
        heading: values.newsletterHeading.trim(),
        blurb: values.newsletterBlurb?.trim() ?? '',
      },
    };

    const state = useCatalogStore.getState();
    if (!saveCatalog({ ...state, site: nextSite, locations })) return;

    allowLeave.current = true;
    pushToast({ tone: 'success', message: 'Site content saved. The public pages are updated.' });
    reset(values);
    setBrandName(nextSite.brand.name);
    setBrandTagline(nextSite.brand.tagline);
    allowLeave.current = false;
  };

  const startAddLocation = () => {
    setEditingLocation(null);
    setLocationOpen(true);
  };

  const startEditLocation = (location: Location) => {
    setEditingLocation(location);
    setLocationOpen(true);
  };

  const saveLocation = (location: Location) => {
    if (!locationSchema.safeParse(location).success) {
      pushToast({ tone: 'error', message: MESSAGES.saveInvalid });
      return;
    }
    setLocations((current) => {
      const exists = current.some((entry) => entry.id === location.id);
      return exists
        ? current.map((entry) => (entry.id === location.id ? location : entry))
        : [...current, location];
    });
    setLocationOpen(false);
    setEditingLocation(null);
    pushToast({ tone: 'info', message: 'Location updated — save the page to publish it.' });
  };

  const removeLocation = () => {
    if (!deletingLocation) return;
    if (locations.length <= 1) {
      pushToast({ tone: 'error', message: 'Keep at least one location.' });
      setDeletingLocation(null);
      return;
    }
    setLocations((current) => current.filter((entry) => entry.id !== deletingLocation.id));
    setDeletingLocation(null);
    pushToast({ tone: 'info', message: 'Location removed — save the page to publish it.' });
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[.18em] text-moss">Content</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">Site content</h1>
        <p className="mt-2 max-w-2xl text-sm text-moss">
          Everything the public site says lives here. Save once to publish all sections in this
          tab.
        </p>
      </div>

      <form
        id="content-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="grid gap-6 xl:grid-cols-[1fr_18rem]"
      >
        <div className="space-y-6">
          <section className="space-y-5 rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
            <h2 className="font-display text-2xl tracking-tight">Brand & hero</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Brand name" htmlFor="content-brand">
                <Input
                  id="content-brand"
                  value={brandName}
                  onChange={(event) => setBrandName(event.target.value)}
                />
              </Field>
              <Field label="Tagline" htmlFor="content-tagline">
                <Input
                  id="content-tagline"
                  value={brandTagline}
                  onChange={(event) => setBrandTagline(event.target.value)}
                />
              </Field>
            </div>
            <Field label="Hero eyebrow" htmlFor="heroEyebrow" error={errors.heroEyebrow?.message} required>
              <Input id="heroEyebrow" {...register('heroEyebrow')} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Hero title" htmlFor="heroTitle" error={errors.heroTitle?.message} required>
                <Input id="heroTitle" {...register('heroTitle')} />
              </Field>
              <Field label="Hero accent" htmlFor="heroAccent" error={errors.heroAccent?.message} required>
                <Input id="heroAccent" {...register('heroAccent')} />
              </Field>
            </div>
            <Field label="Hero subtitle" htmlFor="heroSubtitle" error={errors.heroSubtitle?.message} required>
              <Textarea id="heroSubtitle" rows={3} {...register('heroSubtitle')} />
            </Field>
            <p className="flex items-start gap-2 rounded-xl bg-ink/5 px-4 py-3 text-xs leading-5 text-moss">
              <ImageIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
              Hero video and poster are bundled assets in this demo. Uploading new video is out of
              scope.
            </p>
          </section>

          <section className="space-y-5 rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
            <h2 className="font-display text-2xl tracking-tight">Announcement</h2>
            <Checkbox
              label="Show the announcement bar"
              description="Appears above the home page content."
              {...register('announcementEnabled')}
            />
            <Field label="Announcement text" htmlFor="announcementText" error={errors.announcementText?.message}>
              <Input id="announcementText" {...register('announcementText')} />
            </Field>
            <Field
              label="Link (optional)"
              htmlFor="announcementHref"
              error={errors.announcementHref?.message}
              hint="A path such as /menu or a full https:// URL."
            >
              <Input id="announcementHref" {...register('announcementHref')} />
            </Field>
          </section>

          <section className="space-y-5 rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
            <h2 className="font-display text-2xl tracking-tight">Story</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Story title" htmlFor="storyTitle" error={errors.storyTitle?.message} required>
                <Input id="storyTitle" {...register('storyTitle')} />
              </Field>
              <Field label="Story accent" htmlFor="storyAccent" error={errors.storyAccent?.message} required>
                <Input id="storyAccent" {...register('storyAccent')} />
              </Field>
            </div>
            <Field
              label="Story body"
              htmlFor="storyBody"
              error={errors.storyBody?.message}
              hint="Separate paragraphs with a blank line."
              required
            >
              <Textarea id="storyBody" rows={6} {...register('storyBody')} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Chef name" htmlFor="chefName" error={errors.chefName?.message} required>
                <Input id="chefName" {...register('chefName')} />
              </Field>
              <Field label="Chef title" htmlFor="chefTitle" error={errors.chefTitle?.message} required>
                <Input id="chefTitle" {...register('chefTitle')} />
              </Field>
            </div>
            <Field label="Chef bio" htmlFor="chefBio" error={errors.chefBio?.message}>
              <Textarea id="chefBio" rows={3} {...register('chefBio')} />
            </Field>
          </section>

          <section className="space-y-5 rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
            <div className="flex items-center gap-2">
              <Clock aria-hidden="true" className="size-4 text-olive" />
              <h2 className="font-display text-2xl tracking-tight">Opening hours</h2>
            </div>
            <WeekHoursEditor value={hours} onChange={setHours} idPrefix="site-hours" error={hoursError} />
          </section>

          <section className="space-y-5 rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
            <div className="flex items-center gap-2">
              <Truck aria-hidden="true" className="size-4 text-olive" />
              <h2 className="font-display text-2xl tracking-tight">Delivery & fees</h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Delivery fee ($)" htmlFor="delivery-fee" error={deliveryErrors.fee}>
                <Input
                  id="delivery-fee"
                  inputMode="decimal"
                  value={delivery.fee}
                  onChange={(event) => updateDelivery({ fee: event.target.value })}
                />
              </Field>
              <Field label="Free over ($)" htmlFor="delivery-free" error={deliveryErrors.freeOver}>
                <Input
                  id="delivery-free"
                  inputMode="decimal"
                  value={delivery.freeOver}
                  onChange={(event) => updateDelivery({ freeOver: event.target.value })}
                />
              </Field>
              <Field label="Minimum order ($)" htmlFor="delivery-min" error={deliveryErrors.minOrder}>
                <Input
                  id="delivery-min"
                  inputMode="decimal"
                  value={delivery.minOrder}
                  onChange={(event) => updateDelivery({ minOrder: event.target.value })}
                />
              </Field>
              <Field
                label="Tax rate (%)"
                htmlFor="delivery-tax"
                error={deliveryErrors.taxRate}
                hint="0–30%. Stored as basis points."
              >
                <Input
                  id="delivery-tax"
                  inputMode="decimal"
                  value={delivery.taxRate}
                  onChange={(event) => updateDelivery({ taxRate: event.target.value })}
                />
              </Field>
              <Field label="Prep minutes" htmlFor="delivery-prep" error={deliveryErrors.prepMinutes}>
                <Input
                  id="delivery-prep"
                  inputMode="numeric"
                  value={delivery.prepMinutes}
                  onChange={(event) => updateDelivery({ prepMinutes: event.target.value })}
                />
              </Field>
              <Field
                label="Delivery minutes"
                htmlFor="delivery-drive"
                error={deliveryErrors.deliveryMinutes}
              >
                <Input
                  id="delivery-drive"
                  inputMode="numeric"
                  value={delivery.deliveryMinutes}
                  onChange={(event) => updateDelivery({ deliveryMinutes: event.target.value })}
                />
              </Field>
            </div>
            <Field
              label="Delivery ZIPs"
              htmlFor="delivery-zips"
              error={deliveryErrors.radiusZips}
              hint={`${parseZips(delivery.radiusZips)?.length ?? 0} ZIP codes`}
            >
              <Textarea
                id="delivery-zips"
                rows={3}
                value={delivery.radiusZips}
                onChange={(event) => updateDelivery({ radiusZips: event.target.value })}
                placeholder="97205, 97209, 97214"
              />
            </Field>
            <Checkbox
              label="Only offer slots within opening hours"
              description="When off, checkout explains that demo ordering stays open."
              checked={delivery.enforceHours}
              onChange={(event) => updateDelivery({ enforceHours: event.target.checked })}
            />
            <p className="text-xs text-moss">
              Delivery is currently {formatMoney(site.delivery.feeCents)} and free over{' '}
              {formatMoney(site.delivery.freeOverCents)}.
            </p>
          </section>

          <section className="space-y-5 rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MapPin aria-hidden="true" className="size-4 text-olive" />
                <h2 className="font-display text-2xl tracking-tight">Locations</h2>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={startAddLocation}
                icon={<Plus aria-hidden="true" className="size-3.5" />}
              >
                Add location
              </Button>
            </div>
            {locationsProblem ? (
              <p
                role="alert"
                className="rounded-xl bg-danger/10 px-4 py-3 text-xs font-semibold leading-5 text-danger"
              >
                {locationsProblem}
              </p>
            ) : null}
            <ul className="space-y-3">
              {locations.map((location) => (
                <li
                  key={location.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 p-4"
                >
                  <div>
                    <p className="font-semibold">{location.name}</p>
                    <p className="text-xs text-moss">
                      {location.address.line1}, {location.address.city} {location.address.zip} ·{' '}
                      {location.phone}
                    </p>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-[.1em] text-moss">
                      {location.deliveryEnabled ? 'Delivery' : ''}
                      {location.deliveryEnabled && location.pickupEnabled ? ' · ' : ''}
                      {location.pickupEnabled ? 'Pickup' : ''}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => startEditLocation(location)}
                      icon={<Pencil aria-hidden="true" className="size-3.5" />}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeletingLocation(location)}
                      icon={<Trash2 aria-hidden="true" className="size-3.5" />}
                    >
                      Remove
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-5 rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
            <h2 className="font-display text-2xl tracking-tight">Contact & social</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Email" htmlFor="contactEmail" error={errors.contactEmail?.message} required>
                <Input id="contactEmail" type="email" {...register('contactEmail')} />
              </Field>
              <Field label="Phone" htmlFor="contactPhone" error={errors.contactPhone?.message} required>
                <Input id="contactPhone" type="tel" {...register('contactPhone')} />
              </Field>
              <Field label="Instagram URL" htmlFor="instagram" error={errors.instagram?.message}>
                <Input id="instagram" type="url" {...register('instagram')} />
              </Field>
              <Field label="Facebook URL" htmlFor="facebook" error={errors.facebook?.message}>
                <Input id="facebook" type="url" {...register('facebook')} />
              </Field>
            </div>
          </section>

          <section className="space-y-5 rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
            <h2 className="font-display text-2xl tracking-tight">Newsletter</h2>
            <Field
              label="Heading"
              htmlFor="newsletterHeading"
              error={errors.newsletterHeading?.message}
              required
            >
              <Input id="newsletterHeading" {...register('newsletterHeading')} />
            </Field>
            <Field
              label="Blurb"
              htmlFor="newsletterBlurb"
              error={errors.newsletterBlurb?.message}
            >
              <Textarea id="newsletterBlurb" rows={3} {...register('newsletterBlurb')} />
            </Field>
          </section>
        </div>

        <aside className="xl:sticky xl:top-24 xl:self-start">
          <div className="space-y-3 rounded-2xl border border-ink/10 bg-white/70 p-5">
            <Button type="submit" className="w-full" disabled={!dirty}>
              <Save aria-hidden="true" className="size-4" />
              Save all changes
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => {
                reset();
                setBrandName(site.brand.name);
                setBrandTagline(site.brand.tagline);
                setHours(site.hours);
                setDelivery(deliveryDraft(site.delivery));
                setLocations(savedLocations);
                setDeliveryErrors({});
                setHoursError(undefined);
              }}
            >
              Revert to last saved
            </Button>
            <p className="text-center text-[10px] leading-5 text-moss">
              {dirty ? 'You have unpublished changes.' : 'Everything is saved.'}
            </p>
          </div>
        </aside>
      </form>

      <LocationEditorDialog
        open={locationOpen}
        location={editingLocation}
        fallbackHours={hours}
        takenSlugs={locations
          .filter((entry) => entry.id !== editingLocation?.id)
          .map((entry) => entry.slug)}
        onClose={() => {
          setLocationOpen(false);
          setEditingLocation(null);
        }}
        onSave={saveLocation}
      />

      <ConfirmDialog
        open={deletingLocation !== null}
        title="Remove this location?"
        message={
          deletingLocation
            ? `${deletingLocation.name} will be removed from the public site once you save. At least one location must remain.`
            : ''
        }
        confirmLabel="Remove location"
        onCancel={() => setDeletingLocation(null)}
        onConfirm={removeLocation}
      />

      <Dialog
        open={discardOpen}
        onClose={() => {
          setDiscardOpen(false);
          if (blocker.state === 'blocked') blocker.reset();
        }}
        title="Discard unsaved changes?"
        size="sm"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => {
                setDiscardOpen(false);
                if (blocker.state === 'blocked') blocker.reset();
              }}
            >
              Keep editing
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setDiscardOpen(false);
                allowLeave.current = true;
                if (blocker.state === 'blocked') blocker.proceed();
              }}
            >
              Discard changes
            </Button>
          </>
        }
      >
        <p className="text-sm leading-7 text-moss">
          Site content has unpublished changes. If you leave now, they’ll be lost.
        </p>
      </Dialog>
    </div>
  );
}
