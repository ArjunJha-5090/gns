/** Helpers for "add to calendar" links on events and calendar items. */
const compact = (iso: string) => iso.replace(/-/g, '');
function nextDay(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return dt.toISOString().slice(0, 10);
}

export type CalInput = { title: string; date: string; end?: string; desc?: string; location?: string };

export function googleCalendarUrl(e: CalInput) {
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${compact(e.date)}/${compact(nextDay(e.end || e.date))}`,
    details: e.desc ?? '',
    location: e.location ?? '',
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

export function icsDataUrl(items: CalInput[], name = 'Gyan Niketan School') {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${name}//Calendar//EN`, 'CALSCALE:GREGORIAN', `X-WR-CALNAME:${esc(name)}`];
  for (const e of items) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${compact(e.date)}-${e.title.replace(/[^a-z0-9]/gi, '').slice(0, 40)}@gyanniketan`,
      `DTSTAMP:${compact(e.date)}T000000Z`,
      `DTSTART;VALUE=DATE:${compact(e.date)}`,
      `DTEND;VALUE=DATE:${compact(nextDay(e.end || e.date))}`,
      `SUMMARY:${esc(e.title)}`,
      ...(e.desc ? [`DESCRIPTION:${esc(e.desc)}`] : []),
      ...(e.location ? [`LOCATION:${esc(e.location)}`] : []),
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join('\r\n'))}`;
}

/** True when a calendar item has a full YYYY-MM-DD date. */
export const isFullDate = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
