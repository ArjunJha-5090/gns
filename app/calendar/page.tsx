import type { Metadata } from 'next';
import { Download } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import AddToCalendar from '@/components/site/AddToCalendar';
import Reveal from '@/components/Reveal';
import { calendar, formatDate, settings } from '@/lib/content';
import { icsDataUrl, isFullDate } from '@/lib/calendar';
import { seo } from '@/lib/seo';

export const metadata: Metadata = seo({
  title: `Academic Calendar ${calendar.session} — Gyan Niketan School, Patna`,
  description: `Academic calendar ${calendar.session} of Gyan Niketan School, Patna: term dates, assessments and exams, holidays, vacations and school celebrations.`,
  path: '/calendar',
});

const catStyle: Record<string, string> = {
  Academic: 'bg-blue',
  Exam: 'bg-purple',
  Holiday: 'bg-yellow',
  Event: 'bg-pink',
  PTM: 'bg-coral',
};

const monthKey = (it: { date: string; label: string }) => {
  if (isFullDate(it.date)) return it.date.slice(0, 7);
  return it.label || 'Other';
};

export default function CalendarPage() {
  const items = calendar.items;
  const groups: { key: string; title: string; items: typeof items }[] = [];
  for (const it of items) {
    const key = monthKey(it);
    let g = groups.find((x) => x.key === key);
    if (!g) {
      const title = isFullDate(it.date) ? formatDate(it.date, { month: 'long', year: 'numeric' }) : it.label;
      g = { key, title, items: [] };
      groups.push(g);
    }
    g.items.push(it);
  }
  const datable = items.filter((i) => isFullDate(i.date)).map((i) => ({ title: i.title, date: i.date, end: isFullDate(i.end) ? i.end : undefined, location: settings.name }));

  return (
    <>
      <PageHero
        title="Academic Calendar"
        titleKey="cal.title"
        eyebrow={`Session ${calendar.session}`}
        intro={calendar.note}
        bg="bg-green"
        shapes={[
          ['steps', 'text-yellow'],
          ['circle', 'text-blue'],
        ]}
      />
      <section className="mx-auto max-w-[1100px] px-6 py-14 sm:py-20 sm:px-12 md:py-28">
        <div className="mb-12 flex flex-wrap items-center justify-between gap-6">
          <ul className="flex flex-wrap gap-4 text-[13px] text-ink">
            {Object.entries(catStyle).map(([c, bg]) => (
              <li key={c} className="flex items-center gap-2">
                <span className={`h-3 w-3 rounded-full ${bg}`} /> {c}
              </li>
            ))}
          </ul>
          {datable.length > 0 && (
            <a href={icsDataUrl(datable, `${settings.name} ${calendar.session}`)} download="gyan-niketan-calendar.ics" className="btn-outline">
              <Download size={15} /> Download calendar (.ics)
            </a>
          )}
        </div>
        <div className="space-y-14">
          {groups.map((g) => (
            <Reveal key={g.key}>
              <h2 className="mb-5 text-[1.9rem] font-semibold tracking-tight text-navy">{g.title}</h2>
              <ul className="border-t border-navy/15">
                {g.items.map((it) => (
                  <li key={it.id} className="grid gap-3 border-b border-navy/15 py-5 md:grid-cols-[220px_1fr_auto] md:items-center">
                    <p className="text-[14px] font-semibold text-ink">
                      {isFullDate(it.date)
                        ? `${formatDate(it.date, { day: 'numeric', month: 'short' })}${isFullDate(it.end) ? ` – ${formatDate(it.end, { day: 'numeric', month: 'short' })}` : ''}`
                        : it.label || 'Date TBA'}
                    </p>
                    <p className="flex items-center gap-3 text-[17px] font-medium text-navy">
                      <span className={`h-3 w-3 shrink-0 rounded-full ${catStyle[it.category] ?? 'bg-navy'}`} aria-hidden />
                      {it.title}
                      <span className="sr-only">({it.category})</span>
                    </p>
                    {isFullDate(it.date) && (
                      <AddToCalendar event={{ title: it.title, date: it.date, end: isFullDate(it.end) ? it.end : undefined, location: settings.name }} />
                    )}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
