/** Date helpers shared by server and client components (no content imports). */
import type { Notice } from './content';

/** Notices visible on a given day (YYYY-MM-DD): published and not yet expired. */
export const noticeLive = (n: Notice, day: string) => (!n.publishOn || n.publishOn <= day) && (!n.expiresOn || n.expiresOn >= day);

/** "2026-03-20" → "20 March 2026" without timezone drift. */
export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1)).toLocaleDateString('en-IN', { timeZone: 'UTC', ...opts });
}
export function dateParts(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return {
    day: String(d || 1).padStart(2, '0'),
    month: dt.toLocaleDateString('en', { month: 'long', timeZone: 'UTC' }),
    monthShort: dt.toLocaleDateString('en', { month: 'short', timeZone: 'UTC' }),
    year: String(y),
  };
}
