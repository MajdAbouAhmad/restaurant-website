/** Prevent open redirects: only same-origin absolute paths are allowed. */
export function safeRedirect(from: unknown, fallback = '/account'): string {
  if (typeof from !== 'string' || from.length === 0) return fallback;
  if (!from.startsWith('/')) return fallback;
  if (from.startsWith('//') || from.startsWith('/\\')) return fallback;
  return from;
}
