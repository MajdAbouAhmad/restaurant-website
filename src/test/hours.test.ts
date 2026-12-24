import { describe, expect, it } from 'vitest';
import type { DayHours, Weekday, WeekHours } from '@/data/schema';
import {
  WEEKDAY_KEYS,
  dayHoursLabel,
  formatDateKey,
  formatTimeLabel,
  generateSlots,
  isOpenAt,
  isZipInRadius,
  openStatus,
  zonedTimeToUtc,
} from '@/lib/hours';

const closed: DayHours = { open: null, close: null };

function week(patch: Partial<Record<Weekday, DayHours>>): WeekHours {
  const base = Object.fromEntries(WEEKDAY_KEYS.map((day) => [day, closed])) as WeekHours;
  return { ...base, ...patch };
}

describe('hours', () => {
  it('formats times in 12-hour style', () => {
    expect(formatTimeLabel('17:00')).toBe('5 pm');
    expect(formatTimeLabel('17:30')).toBe('5:30 pm');
    expect(formatTimeLabel('00:05')).toBe('12:05 am');
    expect(formatTimeLabel('12:00')).toBe('12 pm');
  });

  it('handles normal opening hours', () => {
    const hours = week({ wed: { open: '17:00', close: '22:00' } });
    const open = zonedTimeToUtc(2026, 6, 10, 18, 0);
    const early = zonedTimeToUtc(2026, 6, 10, 16, 59);
    expect(isOpenAt(hours, open)).toBe(true);
    expect(isOpenAt(hours, early)).toBe(false);
    expect(openStatus(hours, open).detail).toContain('Closes 10 pm');
  });

  it('handles overnight hours across midnight', () => {
    const hours = week({ fri: { open: '17:00', close: '01:00' } });
    const lateFriday = zonedTimeToUtc(2026, 6, 12, 23, 30);
    const earlySaturday = zonedTimeToUtc(2026, 6, 13, 0, 30);
    const saturdayMorning = zonedTimeToUtc(2026, 6, 13, 2, 0);
    expect(isOpenAt(hours, lateFriday)).toBe(true);
    expect(isOpenAt(hours, earlySaturday)).toBe(true);
    expect(isOpenAt(hours, saturdayMorning)).toBe(false);
  });

  it('labels overnight hours clearly', () => {
    expect(dayHoursLabel({ open: '17:00', close: '01:00' })).toBe('5 pm–1 am');
    expect(dayHoursLabel(closed)).toBe('Closed');
  });

  it('reports the next opening when closed', () => {
    const hours = week({ wed: { open: '17:00', close: '22:00' } });
    const status = openStatus(hours, zonedTimeToUtc(2026, 6, 10, 9, 0));
    expect(status.open).toBe(false);
    expect(status.detail).toBe('Opens today at 5 pm');
  });

  it('formats restaurant-local date keys', () => {
    expect(formatDateKey(zonedTimeToUtc(2026, 1, 2, 12, 0))).toBe('2026-01-02');
  });

  it('checks ZIP coverage', () => {
    expect(isZipInRadius('97205', ['97205', '97209'])).toBe(true);
    expect(isZipInRadius('97205-1234', ['97205'])).toBe(true);
    expect(isZipInRadius('10001', ['97205'])).toBe(false);
  });

  it('generates only future 15-minute slots inside opening hours', () => {
    const hours = week({ wed: { open: '17:00', close: '22:00' } });
    const now = zonedTimeToUtc(2026, 6, 10, 18, 7);
    const slots = generateSlots(hours, { prepMinutes: 15, deliveryMinutes: 30, now, days: 2 });
    expect(slots.length).toBeGreaterThan(0);
    expect(slots.every((slot) => new Date(slot.value).getTime() > now.getTime())).toBe(true);
    expect(slots[0].label).toContain('Today');
    expect(new Date(slots[0].value).getUTCMinutes() % 15).toBe(0);
  });
});
