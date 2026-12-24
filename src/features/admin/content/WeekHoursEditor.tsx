import type { Weekday, WeekHours } from '@/data/schema';
import { WEEKDAY_KEYS, weekdayLabel } from '@/lib/hours';

interface WeekHoursEditorProps {
  value: WeekHours;
  onChange: (hours: WeekHours) => void;
  idPrefix: string;
  error?: string;
}

export function WeekHoursEditor({ value, onChange, idPrefix, error }: WeekHoursEditorProps) {
  const update = (day: Weekday, patch: Partial<WeekHours[Weekday]>) => {
    onChange({ ...value, [day]: { ...value[day], ...patch } });
  };

  return (
    <div className="space-y-3">
      {error ? (
        <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-xs font-semibold text-danger">
          {error}
        </p>
      ) : null}
      <div className="divide-y divide-ink/10 rounded-xl border border-ink/10">
        {WEEKDAY_KEYS.map((day) => {
          const entry = value[day];
          const closed = !entry.open || !entry.close;
          return (
            <div
              key={day}
              className="grid items-center gap-3 px-3 py-2.5 sm:grid-cols-[6.5rem_auto_1fr_1fr]"
            >
              <span className="text-sm font-semibold">{weekdayLabel(day, true)}</span>
              <label className="flex items-center gap-2 text-xs text-moss">
                <input
                  type="checkbox"
                  checked={closed}
                  onChange={(event) =>
                    update(
                      day,
                      event.target.checked
                        ? { open: null, close: null }
                        : { open: '17:00', close: '22:00' },
                    )
                  }
                  className="size-4 accent-olive"
                />
                Closed
              </label>
              <label className="sr-only" htmlFor={`${idPrefix}-${day}-open`}>
                {weekdayLabel(day, true)} opening time
              </label>
              <input
                id={`${idPrefix}-${day}-open`}
                type="time"
                value={entry.open ?? ''}
                disabled={closed}
                onChange={(event) => update(day, { open: event.target.value || null })}
                className="w-full rounded-lg border border-ink/15 bg-white/80 px-3 py-2 text-sm disabled:opacity-40"
              />
              <label className="sr-only" htmlFor={`${idPrefix}-${day}-close`}>
                {weekdayLabel(day, true)} closing time
              </label>
              <input
                id={`${idPrefix}-${day}-close`}
                type="time"
                value={entry.close ?? ''}
                disabled={closed}
                onChange={(event) => update(day, { close: event.target.value || null })}
                className="w-full rounded-lg border border-ink/15 bg-white/80 px-3 py-2 text-sm disabled:opacity-40"
              />
            </div>
          );
        })}
      </div>
      <p className="text-xs leading-5 text-moss">
        Overnight hours are fine: a close time earlier than the open time runs into the next
        morning.
      </p>
    </div>
  );
}
