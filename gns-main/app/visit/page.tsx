import type { Metadata } from 'next';
import { MapPin, Phone } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import VisitBooking from '@/components/site/VisitBooking';
import { admissions, calendar, settings, visit } from '@/lib/content';
import { school } from '@/lib/site-data';
import { seo } from '@/lib/seo';

export const metadata: Metadata = seo({
  title: 'Book a Campus Visit — Gyan Niketan School, Patna',
  description: 'Pick a day and time to tour Gyan Niketan School, Patna — classrooms, labs, library and playground — and meet the admissions team.',
  path: '/visit',
});

/** Every date covered by a holiday on the academic calendar. */
function holidayDates() {
  const out: string[] = [];
  for (const c of calendar.items) {
    if (c.category !== 'Holiday' || !c.date) continue;
    const [y, m, d] = c.date.split('-').map(Number);
    const end = c.end || c.date;
    for (let k = 0; k < 60; k++) {
      const day = new Date(Date.UTC(y, m - 1, d + k)).toISOString().slice(0, 10);
      if (day > end) break;
      out.push(day);
    }
  }
  return out;
}

export default function VisitPage() {
  return (
    <>
      <PageHero
        title={visit.heading}
        titleKey="visit.cta"
        eyebrow={`Admissions ${settings.admissions.session}`}
        intro={visit.intro}
        introHi={visit.introHi}
        bg="bg-green"
        fg="text-navy"
        shapes={[
          ['pyramid', 'text-yellow'],
          ['circle', 'text-blue'],
        ]}
      />
      <section className="mx-auto max-w-[1400px] px-6 py-14 sm:py-20 sm:px-12 md:py-28">
        <VisitBooking visit={visit} closed={holidayDates()} classes={admissions.ageRules.map((r) => r.className)} />
        <div className="mt-20 grid gap-6 border-t border-navy/10 pt-10 text-[15px] text-ink md:grid-cols-3">
          <p>{visit.note}</p>
          <a href={settings.mapUrl} target="_blank" rel="noopener noreferrer" className="flex gap-3 hover:text-blue">
            <MapPin size={18} className="mt-0.5 shrink-0 text-blue" /> {settings.address}
          </a>
          <a href={school.phoneHref} className="flex gap-3 hover:text-blue">
            <Phone size={18} className="mt-0.5 shrink-0 text-blue" /> Prefer to call? {settings.phone}
          </a>
        </div>
      </section>
    </>
  );
}
