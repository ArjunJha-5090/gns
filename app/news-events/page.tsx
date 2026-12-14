import type { Metadata } from 'next';
import Image from 'next/image';
import Shape, { type ShapeName } from '@/components/Shape';
import PageHero from '@/components/site/PageHero';
import AddToCalendar from '@/components/site/AddToCalendar';
import JsonLd from '@/components/site/JsonLd';
import Reveal from '@/components/Reveal';
import { events, dateParts, settings } from '@/lib/content';
import { siteUrl } from '@/lib/site-data';
import { seo } from '@/lib/seo';

export const metadata: Metadata = seo({
  title: 'News & Events — Gyan Niketan School, Patna',
  description: 'The latest news, announcements and upcoming events at Gyan Niketan School, Patna: annual day, sports meet, exhibitions, celebrations and more.',
  path: '/news-events',
});

const typeStyle: Record<string, { bg: string; fg: string; shape: ShapeName }> = {
  Event: { bg: 'bg-purple', fg: 'text-white', shape: 'quarters' },
  Academic: { bg: 'bg-green', fg: 'text-navy', shape: 'book' },
  Sports: { bg: 'bg-coral', fg: 'text-navy-deep', shape: 'bars' },
  Notice: { bg: 'bg-yellow', fg: 'text-navy', shape: 'chevrons' },
};

export default function NewsEventsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((e) => e.date >= today);
  const past = events.filter((e) => e.date < today).reverse();
  const location = { '@type': 'Place', name: settings.name, address: settings.address };

  const Card = ({ e, i }: { e: (typeof events)[number]; i: number }) => {
    const d = dateParts(e.date);
    const st = typeStyle[e.type] ?? typeStyle.Event;
    return (
      <Reveal delay={(i % 3) * 0.08} y={50} className="h-full">
        <article className="group flex h-full flex-col border border-navy/10 bg-white">
          <div className={`relative flex items-end overflow-hidden p-6 ${e.image ? 'h-56 text-white' : `h-44 ${st.bg} ${st.fg}`}`}>
            {e.image ? (
              <>
                <Image src={e.image} alt={e.title} fill sizes="(min-width:1024px) 30vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/30 to-transparent" />
              </>
            ) : (
              <Shape name={st.shape} className="absolute -right-6 -top-6 h-36 w-36 opacity-30 transition-transform duration-700 group-hover:rotate-[30deg] group-hover:opacity-60" />
            )}
            <p className="relative leading-none">
              <span className="block text-[4rem] font-light tracking-[-0.05em]">{d.day}</span>
              <span className="mt-2 block text-[12px] font-semibold uppercase tracking-[0.2em]">{d.month} {d.year}</span>
            </p>
          </div>
          <div className="flex flex-1 flex-col p-6">
            <p className="text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-blue">{e.type}</p>
            <h3 className="mt-3 text-[1.3rem] font-semibold leading-snug text-navy">{e.title}</h3>
            <p className="mt-3 flex-1 text-[14px] leading-relaxed text-ink">{e.desc}</p>
            <AddToCalendar className="mt-6" event={{ title: e.title, date: e.date, desc: e.desc, location: settings.address }} />
          </div>
        </article>
      </Reveal>
    );
  };

  return (
    <>
      <JsonLd
        data={events.map((e) => ({
          '@context': 'https://schema.org',
          '@type': 'Event',
          name: e.title,
          description: e.desc,
          startDate: e.date,
          eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
          eventStatus: 'https://schema.org/EventScheduled',
          location,
          organizer: { '@type': 'School', name: settings.name, url: siteUrl },
        }))}
      />
      <PageHero
        title="News & Events"
        titleKey="home.newsTitle"
        eyebrow="Stay up to date"
        intro="Celebrations, competitions, exhibitions and important dates from across the school."
        bg="bg-purple"
        shapes={[
          ['quarters', 'text-pink'],
          ['bowtie', 'text-yellow'],
        ]}
      />
      <section className="mx-auto max-w-[1400px] px-6 py-14 sm:py-20 sm:px-12 md:py-28">
        {upcoming.length > 0 && (
          <>
            <h2 className="mb-10 text-[2.4rem] font-semibold tracking-[-0.03em] text-navy sm:text-5xl">Upcoming</h2>
            <ul className="mb-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((e, i) => (
                <li key={e.id}><Card e={e} i={i} /></li>
              ))}
            </ul>
          </>
        )}
        {past.length > 0 && (
          <>
            <h2 className="mb-10 text-[2.4rem] font-semibold tracking-[-0.03em] text-navy sm:text-5xl">Past events</h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {past.map((e, i) => (
                <li key={e.id}><Card e={e} i={i} /></li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}
