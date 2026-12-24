import type { DayHours, Weekday, WeekHours } from '@/data/schema';

export const closedDay: DayHours = { open: null, close: null };

export function openDay(open: string, close: string): DayHours {
  return { open, close };
}

/** Build a week from a default and a set of closed days. */
export function buildWeek(
  open: string,
  close: string,
  closed: Weekday[] = [],
): WeekHours {
  const week = {} as WeekHours;
  for (const day of ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as Weekday[]) {
    week[day] = closed.includes(day) ? { ...closedDay } : openDay(open, close);
  }
  return week;
}

/** Diner-friendly summary such as "Tue–Sun · 5:00 pm–10:00 pm". */
export function summariseWeek(hours: WeekHours): string {
  const groups = new Map<string, Weekday[]>();
  for (const day of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as Weekday[]) {
    const entry = hours[day];
    const key = entry.open && entry.close ? `${entry.open}-${entry.close}` : 'closed';
    const list = groups.get(key) ?? [];
    list.push(day);
    groups.set(key, list);
  }

  const labels: Record<Weekday, string> = {
    sun: 'Sun',
    mon: 'Mon',
    tue: 'Tue',
    wed: 'Wed',
    thu: 'Thu',
    fri: 'Fri',
    sat: 'Sat',
  };

  return Array.from(groups.entries())
    .map(([key, days]) => {
      const label =
        days.length > 2
          ? `${labels[days[0]]}–${labels[days[days.length - 1]]}`
          : days.map((day) => labels[day]).join(', ');
      if (key === 'closed') return `${label} closed`;
      const [open, close] = key.split('-');
      return `${label} · ${open}–${close}`;
    })
    .join(' · ');
}
