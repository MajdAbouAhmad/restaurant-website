import { useEffect, useState } from 'react';
import type { WeekHours } from '@/data/schema';
import { formatDateKey, openStatus, type OpenStatus } from '@/lib/hours';

function useMinuteTick(): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const update = () => setTick((value) => value + 1);
    const interval = window.setInterval(update, 60_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') update();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', update);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', update);
    };
  }, []);
  return tick;
}

export function useTodayKey(): string {
  useMinuteTick();
  return formatDateKey(new Date());
}

export function useOpenStatus(hours: WeekHours): OpenStatus {
  useMinuteTick();
  return openStatus(hours, new Date());
}
