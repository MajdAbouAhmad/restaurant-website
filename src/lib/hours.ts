import {
  RESTAURANT_TZ,
  type DayHours,
  type Weekday,
  type WeekHours,
} from '@/data/schema';

export const WEEKDAY_KEYS: Weekday[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

const WEEKDAY_LABELS: Record<Weekday, string> = {
  sun: 'Sun',
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
};

const WEEKDAY_LONG: Record<Weekday, string> = {
  sun: 'Sunday',
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
};

const partsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: RESTAURANT_TZ,
  weekday: 'short',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

const WEEKDAY_FROM_SHORT: Record<string, Weekday> = {
  Sun: 'sun',
  Mon: 'mon',
  Tue: 'tue',
  Wed: 'wed',
  Thu: 'thu',
  Fri: 'fri',
  Sat: 'sat',
};

export interface ZonedParts {
  weekday: Weekday;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export function zonedParts(date: Date): ZonedParts {
  const parts = partsFormatter.formatToParts(date);
  const find = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';
  const weekday = WEEKDAY_FROM_SHORT[find('weekday')] ?? 'sun';
  let hour = Number(find('hour'));
  if (hour === 24) hour = 0;
  return {
    weekday,
    year: Number(find('year')),
    month: Number(find('month')),
    day: Number(find('day')),
    hour,
    minute: Number(find('minute')),
    second: Number(find('second')),
  };
}

export function toMinutes(value: string): number {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

export function formatTimeLabel(value: string): string {
  const [hourString, minuteString] = value.split(':');
  const hour = Number(hourString);
  const period = hour >= 12 ? 'pm' : 'am';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return minuteString === '00'
    ? `${hour12} ${period}`
    : `${hour12}:${minuteString} ${period}`;
}

export function weekdayLabel(day: Weekday, long = false): string {
  return long ? WEEKDAY_LONG[day] : WEEKDAY_LABELS[day];
}

export function isOpenAt(hours: WeekHours, date: Date = new Date()): boolean {
  const parts = zonedParts(date);
  const minutes = parts.hour * 60 + parts.minute;

  const today = hours[parts.weekday];
  if (today.open && today.close) {
    const open = toMinutes(today.open);
    const close = toMinutes(today.close);
    if (close > open) {
      if (minutes >= open && minutes < close) return true;
    } else if (minutes >= open) {
      return true;
    }
  }

  const previousIndex = (WEEKDAY_KEYS.indexOf(parts.weekday) + 6) % 7;
  const previous = hours[WEEKDAY_KEYS[previousIndex]];
  if (previous.open && previous.close) {
    const open = toMinutes(previous.open);
    const close = toMinutes(previous.close);
    if (close <= open && minutes < close) return true;
  }

  return false;
}

export interface OpenStatus {
  open: boolean;
  label: string;
  detail: string;
}

function nextOpening(hours: WeekHours, date: Date): { day: Weekday; time: string; offset: number } | null {
  const parts = zonedParts(date);
  const todayIndex = WEEKDAY_KEYS.indexOf(parts.weekday);
  const minutes = parts.hour * 60 + parts.minute;

  for (let offset = 0; offset <= 7; offset += 1) {
    const day = WEEKDAY_KEYS[(todayIndex + offset) % 7];
    const entry = hours[day];
    if (!entry.open || !entry.close) continue;
    if (offset === 0 && minutes >= toMinutes(entry.open)) continue;
    return { day, time: entry.open, offset };
  }
  return null;
}

export function openStatus(hours: WeekHours, date: Date = new Date()): OpenStatus {
  const parts = zonedParts(date);
  const today = hours[parts.weekday];
  if (isOpenAt(hours, date)) {
    const closesToday =
      today.open && today.close && toMinutes(today.close) > toMinutes(today.open)
        ? today.close
        : null;
    return {
      open: true,
      label: 'Open now',
      detail: closesToday ? `Closes ${formatTimeLabel(closesToday)}` : 'Serving late',
    };
  }

  const next = nextOpening(hours, date);
  if (!next) return { open: false, label: 'Closed', detail: 'Hours unavailable' };
  const dayLabel =
    next.offset === 0
      ? 'today'
      : next.offset === 1
        ? 'tomorrow'
        : weekdayLabel(next.day, true);
  return {
    open: false,
    label: 'Closed',
    detail: `Opens ${dayLabel} at ${formatTimeLabel(next.time)}`,
  };
}

export function dayHoursLabel(day: DayHours): string {
  if (!day.open || !day.close) return 'Closed';
  return `${formatTimeLabel(day.open)}–${formatTimeLabel(day.close)}`;
}

export function formatDateKey(date: Date = new Date()): string {
  const parts = zonedParts(date);
  return `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
}

export function todayKey(): string {
  return formatDateKey(new Date());
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: RESTAURANT_TZ,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: RESTAURANT_TZ,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(iso));
}

function offsetAt(date: Date): number {
  const parts = zonedParts(date);
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** Convert a wall-clock time in the restaurant timezone to a real instant. */
export function zonedTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
): Date {
  const guess = Date.UTC(year, month - 1, day, hour, minute, 0);
  const offset = offsetAt(new Date(guess));
  return new Date(guess - offset);
}

export interface Slot {
  value: string;
  label: string;
  dayLabel: string;
}

interface SlotOptions {
  prepMinutes: number;
  deliveryMinutes: number;
  days?: number;
  stepMinutes?: number;
  now?: Date;
}

/**
 * 15-minute pickup/delivery slots for the next seven open days.
 * Times are wall-clock times in Portland, converted to real instants.
 */
export function generateSlots(hours: WeekHours, options: SlotOptions): Slot[] {
  const {
    prepMinutes,
    deliveryMinutes,
    days = 7,
    stepMinutes = 15,
    now = new Date(),
  } = options;

  const base = zonedParts(now);
  const slots: Slot[] = [];
  const startOfToday = Date.UTC(base.year, base.month - 1, base.day);

  for (let offset = 0; offset < days; offset += 1) {
    const date = new Date(startOfToday + offset * 86_400_000);
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;
    const day = date.getUTCDate();
    const weekday = WEEKDAY_KEYS[date.getUTCDay()];
    const entry = hours[weekday];
    if (!entry.open || !entry.close) continue;

    const open = toMinutes(entry.open);
    const close = toMinutes(entry.close);
    const end = (close <= open ? close + 1440 : close) - deliveryMinutes;
    const start = open + prepMinutes;
    const first = Math.ceil(start / stepMinutes) * stepMinutes;

    const dayLabel =
      offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : weekdayLabel(weekday, true);

    for (let minute = first; minute <= end; minute += stepMinutes) {
      const hour = Math.floor(minute / 60) % 24;
      const minuteOfHour = minute % 60;
      const dayShift = Math.floor(minute / 1440);
      const instant = zonedTimeToUtc(year, month, day + dayShift, hour, minuteOfHour);
      if (instant.getTime() <= now.getTime()) continue;
      slots.push({
        value: instant.toISOString(),
        label: `${dayLabel} · ${formatTimeLabel(
          `${String(hour).padStart(2, '0')}:${String(minuteOfHour).padStart(2, '0')}`,
        )}`,
        dayLabel,
      });
    }
  }

  return slots;
}

export function isZipInRadius(zip: string, zips: string[]): boolean {
  const base = zip.slice(0, 5);
  return zips.includes(base);
}
