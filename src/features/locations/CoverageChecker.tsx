import { useState, type FormEvent } from 'react';
import { CheckCircle2, MapPin, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Link } from 'react-router';
import { isZipInRadius } from '@/lib/hours';
import { formatMoney } from '@/lib/money';
import { useLocations, useSite } from '@/store/selectors';

type Result = { kind: 'ok'; zip: string } | { kind: 'miss'; zip: string } | null;

export function CoverageChecker({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const site = useSite();
  const locations = useLocations();
  const pickup = locations.find((location) => location.pickupEnabled);
  const [zip, setZip] = useState('');
  const [result, setResult] = useState<Result>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = zip.trim();
    if (!/^\d{5}(-\d{4})?$/.test(value)) {
      setError('Enter a 5-digit ZIP code, such as 97205.');
      setResult(null);
      return;
    }
    setError(null);
    setResult(
      isZipInRadius(value, site.delivery.radiusZips)
        ? { kind: 'ok', zip: value.slice(0, 5) }
        : { kind: 'miss', zip: value.slice(0, 5) },
    );
  };

  return (
    <div>
      <form onSubmit={submit} className="flex flex-wrap items-end gap-3" noValidate>
        <div className="min-w-[10rem] flex-1">
          <label
            htmlFor={`coverage-${tone}`}
            className={
              tone === 'dark'
                ? 'text-[10px] font-bold uppercase tracking-[.18em] text-white/60'
                : 'text-[10px] font-bold uppercase tracking-[.18em] text-moss'
            }
          >
            Check delivery
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id={`coverage-${tone}`}
              type="text"
              inputMode="numeric"
              maxLength={10}
              value={zip}
              onChange={(event) => {
                setZip(event.target.value);
                if (error) setError(null);
              }}
              placeholder="ZIP code"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `coverage-${tone}-error` : undefined}
              className={
                tone === 'dark'
                  ? 'w-full rounded-full border border-white/25 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:border-lime focus:outline-none focus:ring-2 focus:ring-lime/70'
                  : 'w-full rounded-full border border-ink/15 bg-white/80 px-4 py-3 text-sm text-ink placeholder:text-moss/60 focus:border-olive focus:outline-none focus:ring-2 focus:ring-lime/70'
              }
            />
            <Button type="submit" variant={tone === 'dark' ? 'lime' : 'primary'}>
              Check
            </Button>
          </div>
          {error ? (
            <p
              id={`coverage-${tone}-error`}
              role="alert"
              className="mt-2 text-xs font-semibold text-danger"
            >
              {error}
            </p>
          ) : null}
        </div>
      </form>

      <div aria-live="polite" className="mt-4 text-sm leading-6">
        {result?.kind === 'ok' ? (
          <p
            className={
              tone === 'dark'
                ? 'flex gap-2 rounded-xl bg-lime/15 px-4 py-3 text-lime'
                : 'flex gap-2 rounded-xl bg-success/10 px-4 py-3 text-success'
            }
          >
            <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              We deliver to {result.zip} — about {site.delivery.deliveryMinutes} minutes,{' '}
              {formatMoney(site.delivery.feeCents)} delivery (free over{' '}
              {formatMoney(site.delivery.freeOverCents)}).
            </span>
          </p>
        ) : result?.kind === 'miss' ? (
          <div
            className={
              tone === 'dark'
                ? 'flex gap-2 rounded-xl bg-white/10 px-4 py-3 text-white/80'
                : 'flex gap-2 rounded-xl bg-warning/10 px-4 py-3 text-warning'
            }
          >
            <XCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              We don’t reach {result.zip} yet. Pickup is available
              {pickup ? ` at ${pickup.name}` : ''} — no minimum, ready in about{' '}
              {site.delivery.prepMinutes} minutes.{' '}
              <Link to="/locations" className="underline underline-offset-2">
                See locations
              </Link>
              .
            </span>
          </div>
        ) : (
          <p className={tone === 'dark' ? 'text-white/50' : 'text-moss'}>
            <MapPin aria-hidden="true" className="mr-1.5 inline size-3.5" />
            Delivery across {site.delivery.radiusZips.length} Portland ZIPs.
          </p>
        )}
      </div>
    </div>
  );
}
