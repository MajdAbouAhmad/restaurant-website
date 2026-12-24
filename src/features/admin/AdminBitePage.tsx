import { useMemo, useState } from 'react';
import { CalendarDays, Flame, RotateCcw, Save } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Field';
import { formatMoney } from '@/lib/money';
import { getBiteOfDay } from '@/lib/bite';
import { formatDateKey, zonedTimeToUtc } from '@/lib/hours';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useCatalogStore } from '@/store/catalog';
import { useMenuItems } from '@/store/selectors';
import { useUIStore } from '@/store/ui';

function dateFromKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return zonedTimeToUtc(year, month, day, 12, 0);
}

export function AdminBitePage() {
  usePageMeta('Bite of the Day', 'Choose the featured dish for a specific date.', {
    noindex: true,
  });
  const items = useMenuItems();
  const categories = useCatalogStore((state) => state.categories);
  const biteOverrides = useCatalogStore((state) => state.biteOverrides);
  const setBiteOverride = useCatalogStore((state) => state.setBiteOverride);
  const clearBiteOverride = useCatalogStore((state) => state.clearBiteOverride);
  const pushToast = useUIStore((state) => state.pushToast);

  const today = formatDateKey(new Date());
  const [dateKey, setDateKey] = useState(today);
  const [itemId, setItemId] = useState('');

  const available = useMemo(() => items.filter((item) => item.available), [items]);
  const overrideId = biteOverrides[dateKey];
  const overrideItem = overrideId ? items.find((item) => item.id === overrideId) : null;
  const automatic = useMemo(
    () =>
      getBiteOfDay(
        { items, biteOverrides },
        dateFromKey(dateKey),
      ),
    [items, biteOverrides, dateKey],
  );
  const preview = overrideItem?.available ? overrideItem : automatic;
  const selectedItem = itemId ? items.find((item) => item.id === itemId) : null;
  const categoryName = (id: string) =>
    categories.find((category) => category.id === id)?.name ?? 'Menu';

  const save = () => {
    if (!itemId) return;
    if (setBiteOverride(dateKey, itemId)) {
      const item = items.find((entry) => entry.id === itemId);
      pushToast({
        tone: 'success',
        message: `${item?.name ?? 'Dish'} is the Bite of the Day for ${dateKey}.`,
      });
      setItemId('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[.18em] text-moss">Home page</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">Bite of the Day</h1>
        <p className="mt-2 max-w-2xl text-sm text-moss">
          Pick a date and a dish to override the automatic rotation. If no override is set,
          featured dishes rotate daily — and if the chosen dish becomes unavailable, the public
          site falls back to that rotation automatically.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_.9fr]">
        <section className="space-y-5 rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
          <Field label="Date" htmlFor="bite-date" hint="Times use the Portland restaurant day.">
            <Input
              id="bite-date"
              type="date"
              value={dateKey}
              onChange={(event) => {
                setDateKey(event.target.value || today);
                setItemId('');
              }}
            />
          </Field>

          <div className="rounded-xl bg-ink/5 px-4 py-3 text-xs leading-5 text-moss">
            {overrideId ? (
              overrideItem ? (
                <>
                  This date is using an override: <strong>{overrideItem.name}</strong>
                  {!overrideItem.available ? ' (currently unavailable — the public site is falling back to rotation).' : '.'}
                </>
              ) : (
                <>The override points at a deleted dish, so rotation is being used.</>
              )
            ) : (
              <>
                No override for this date. Automatic rotation picks{' '}
                <strong>{automatic?.name ?? 'nothing yet'}</strong>.
              </>
            )}
          </div>

          <Field
            label="Choose a dish"
            htmlFor="bite-item"
            hint="Only available dishes can be featured."
          >
            <Select
              id="bite-item"
              value={itemId}
              onChange={(event) => setItemId(event.target.value)}
            >
              <option value="">Keep the automatic rotation</option>
              {available.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} — {categoryName(item.categoryId)} — {formatMoney(item.priceCents)}
                </option>
              ))}
            </Select>
          </Field>

          {selectedItem && !selectedItem.featured ? (
            <p className="rounded-xl bg-warning/10 px-4 py-3 text-xs font-semibold leading-5 text-warning">
              {selectedItem.name} is not marked featured. You can still override a single date,
              but the automatic rotation only uses featured dishes.
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <Button
              onClick={save}
              disabled={!itemId}
              icon={<Save aria-hidden="true" className="size-4" />}
            >
              Save override
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                if (!overrideId) {
                  pushToast({ tone: 'info', message: 'This date is already on rotation.' });
                  return;
                }
                if (clearBiteOverride(dateKey)) {
                  pushToast({ tone: 'success', message: 'Override cleared. Rotation restored.' });
                }
              }}
              disabled={!overrideId}
              icon={<RotateCcw aria-hidden="true" className="size-4" />}
            >
              Clear override
            </Button>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white/70">
            <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 py-4">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-moss">
                <Flame aria-hidden="true" className="size-3.5 text-olive" />
                Public preview
              </p>
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-moss">
                <CalendarDays aria-hidden="true" className="size-3.5" />
                {dateKey}
              </p>
            </div>
            {preview ? (
              <div>
                <div className="aspect-[4/3] overflow-hidden bg-forest-800">
                  <AssetImage asset={preview.image} className="h-full w-full" />
                </div>
                <div className="p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[.16em] text-olive">
                    Bite of the day
                  </p>
                  <h2 className="mt-2 font-display text-3xl tracking-tight">{preview.name}</h2>
                  <p className="mt-2 text-sm leading-6 text-moss">{preview.description}</p>
                  <p className="mt-3 font-display text-xl italic text-olive">
                    {formatMoney(preview.priceCents)}
                  </p>
                </div>
              </div>
            ) : (
              <p className="px-5 py-10 text-center text-sm text-moss">
                No featured dishes yet. Mark a dish featured in the menu manager.
              </p>
            )}
          </div>
          <p className="rounded-2xl border border-ink/10 bg-white/60 p-4 text-xs leading-5 text-moss">
            Rotation is deterministic by date, so the same dish is chosen all day and the home
            page stays stable across reloads in this tab.
          </p>
        </aside>
      </div>
    </div>
  );
}
