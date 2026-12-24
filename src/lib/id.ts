import { formatDateKey } from './hours';

/** Stable-enough unique IDs for a tab-scoped demo. */
export function newId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function base36(length: number): string {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyz';
  const values = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) {
    crypto.getRandomValues(values);
  } else {
    for (let index = 0; index < length; index += 1) {
      values[index] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(values, (value) => alphabet[value % alphabet.length]).join('');
}

/**
 * Human-friendly order number: OMB-YYMMDD-XXXX. The date stamp uses the
 * restaurant's timezone so it always matches the placed-at time shown in the
 * UI, even when the visitor's device is in another zone.
 */
export function makeOrderNumber(date: Date, existing: string[] = []): string {
  const [year, month, day] = formatDateKey(date).split('-');
  const stamp = `${year.slice(2)}${month}${day}`;
  let candidate = `OMB-${stamp}-${base36(4)}`;
  let guard = 0;
  while (existing.includes(candidate) && guard < 20) {
    candidate = `OMB-${stamp}-${base36(4)}`;
    guard += 1;
  }
  return candidate;
}
