import { useEffect, useState } from 'react';
import { isHttpsUrl, type Location, type WeekHours } from '@/data/schema';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Checkbox, Field, Input } from '@/components/ui/Field';
import { newId } from '@/lib/id';
import { slugify, uniqueSlug } from '@/lib/slug';
import { WeekHoursEditor } from './WeekHoursEditor';

interface LocationEditorDialogProps {
  open: boolean;
  location: Location | null;
  fallbackHours: WeekHours;
  takenSlugs: string[];
  onClose: () => void;
  onSave: (location: Location) => void;
}

interface Draft {
  name: string;
  line1: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  mapUrl: string;
  note: string;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
}

export function LocationEditorDialog({
  open,
  location,
  fallbackHours,
  takenSlugs,
  onClose,
  onSave,
}: LocationEditorDialogProps) {
  const [draft, setDraft] = useState<Draft>({
    name: '',
    line1: '',
    city: 'Portland',
    state: 'OR',
    zip: '',
    phone: '',
    mapUrl: '',
    note: '',
    deliveryEnabled: true,
    pickupEnabled: true,
  });
  const [hours, setHours] = useState<WeekHours>(fallbackHours);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (location) {
      setDraft({
        name: location.name,
        line1: location.address.line1,
        city: location.address.city,
        state: location.address.state,
        zip: location.address.zip,
        phone: location.phone,
        mapUrl: location.mapUrl,
        note: location.note ?? '',
        deliveryEnabled: location.deliveryEnabled,
        pickupEnabled: location.pickupEnabled,
      });
      setHours(location.hours);
    } else {
      setDraft({
        name: '',
        line1: '',
        city: 'Portland',
        state: 'OR',
        zip: '',
        phone: '',
        mapUrl: '',
        note: '',
        deliveryEnabled: true,
        pickupEnabled: true,
      });
      setHours(fallbackHours);
    }
  }, [open, location, fallbackHours]);

  const update = (patch: Partial<Draft>) => setDraft((value) => ({ ...value, ...patch }));

  const submit = () => {
    const nextErrors: Record<string, string> = {};
    if (draft.name.trim().length < 2) nextErrors.name = 'Add a location name.';
    if (draft.line1.trim().length < 3) nextErrors.line1 = 'Add a street address.';
    if (draft.city.trim().length < 2) nextErrors.city = 'Add a city.';
    if (!/^[A-Za-z]{2}$/.test(draft.state.trim())) nextErrors.state = 'Use a 2-letter state.';
    if (!/^\d{5}(-\d{4})?$/.test(draft.zip.trim())) nextErrors.zip = 'Use a 5-digit ZIP.';
    if (draft.phone.replace(/\D/g, '').length < 7) nextErrors.phone = 'Add a phone number.';
    for (const day of Object.keys(hours) as Array<keyof WeekHours>) {
      const entry = hours[day];
      if (entry.open && entry.close && entry.open === entry.close) {
        nextErrors.hours = 'A day cannot open and close at the same time.';
      }
    }
    if (!draft.deliveryEnabled && !draft.pickupEnabled) {
      nextErrors.flags = 'Enable delivery, pickup, or both.';
    }
    if (draft.mapUrl.trim() && !isHttpsUrl(draft.mapUrl)) {
      nextErrors.mapUrl = 'Use a full https:// URL, or leave blank to generate one.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const mapUrl =
      draft.mapUrl.trim() ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${draft.line1}, ${draft.city}, ${draft.state} ${draft.zip}`,
      )}`;

    onSave({
      id: location?.id ?? newId('loc'),
      slug: location?.slug ?? uniqueSlug(slugify(draft.name), takenSlugs),
      name: draft.name.trim(),
      address: {
        line1: draft.line1.trim(),
        city: draft.city.trim(),
        state: draft.state.trim().toUpperCase(),
        zip: draft.zip.trim(),
      },
      phone: draft.phone.trim(),
      hours,
      image: location?.image ?? {
        kind: 'seed',
        key: 'space/interior',
        alt: `${draft.name.trim()} dining room`,
      },
      mapUrl,
      deliveryEnabled: draft.deliveryEnabled,
      pickupEnabled: draft.pickupEnabled,
      note: draft.note.trim() || undefined,
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={location ? `Edit ${location.name}` : 'Add a location'}
      description="Locations power the public locations page, pickup choices, and directions links."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>{location ? 'Save location' : 'Add location'}</Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label="Name" htmlFor="location-name" error={errors.name} required>
          <Input
            id="location-name"
            value={draft.name}
            onChange={(event) => update({ name: event.target.value })}
            placeholder="Alberta Arts"
          />
        </Field>
        <Field label="Street address" htmlFor="location-line1" error={errors.line1} required>
          <Input
            id="location-line1"
            value={draft.line1}
            onChange={(event) => update({ line1: event.target.value })}
            placeholder="204 Alder Street"
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-[1.4fr_.5fr_.7fr]">
          <Field label="City" htmlFor="location-city" error={errors.city} required>
            <Input
              id="location-city"
              value={draft.city}
              onChange={(event) => update({ city: event.target.value })}
            />
          </Field>
          <Field label="State" htmlFor="location-state" error={errors.state} required>
            <Input
              id="location-state"
              value={draft.state}
              maxLength={2}
              onChange={(event) => update({ state: event.target.value })}
            />
          </Field>
          <Field label="ZIP" htmlFor="location-zip" error={errors.zip} required>
            <Input
              id="location-zip"
              value={draft.zip}
              maxLength={10}
              onChange={(event) => update({ zip: event.target.value })}
            />
          </Field>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Phone" htmlFor="location-phone" error={errors.phone} required>
            <Input
              id="location-phone"
              value={draft.phone}
              onChange={(event) => update({ phone: event.target.value })}
              placeholder="(503) 555-0142"
            />
          </Field>
          <Field
            label="Map URL (optional)"
            htmlFor="location-map"
            error={errors.mapUrl}
            hint="Leave blank to generate a Google Maps link."
          >
            <Input
              id="location-map"
              type="url"
              value={draft.mapUrl}
              aria-invalid={errors.mapUrl ? true : undefined}
              onChange={(event) => update({ mapUrl: event.target.value })}
              placeholder="https://…"
            />
          </Field>
        </div>
        <Field label="Note (optional)" htmlFor="location-note">
          <Input
            id="location-note"
            value={draft.note}
            onChange={(event) => update({ note: event.target.value })}
            placeholder="Walk-ins welcome at the bar."
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Checkbox
            label="Delivery from here"
            checked={draft.deliveryEnabled}
            onChange={(event) => update({ deliveryEnabled: event.target.checked })}
          />
          <Checkbox
            label="Pickup here"
            checked={draft.pickupEnabled}
            onChange={(event) => update({ pickupEnabled: event.target.checked })}
          />
        </div>
        {errors.flags ? (
          <p role="alert" className="text-xs font-semibold text-danger">
            {errors.flags}
          </p>
        ) : null}
        <div>
          <h3 className="mb-3 text-[10px] font-bold uppercase tracking-[.18em] text-ink">
            Location hours
          </h3>
          <WeekHoursEditor
            value={hours}
            onChange={setHours}
            idPrefix="location-hours"
            error={errors.hours}
          />
        </div>
      </div>
    </Dialog>
  );
}
