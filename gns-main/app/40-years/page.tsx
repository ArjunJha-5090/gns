import type { Metadata } from 'next';
import PageHero from '@/components/site/PageHero';
import Timeline from '@/components/site/Timeline';
import MemoryWall from '@/components/site/MemoryWall';
import { L, T } from '@/components/i18n/LangProvider';
import { timeline } from '@/lib/content';
import { seo } from '@/lib/seo';

export const metadata: Metadata = seo({
  title: '40 Years of Gyan Niketan (1986–2026) — Gyan Niketan School, Patna',
  description: 'Four decades of Gyan Niketan School, Patna: our story from 1986 to today, and a memory wall from alumni, parents and teachers.',
  path: '/40-years',
});

export default function FortyYearsPage() {
  return (
    <>
      <PageHero
        title={timeline.heading}
        titleHi={timeline.headingHi}
        eyebrow="1986 – 2026"
        intro={timeline.intro}
        introHi={timeline.introHi}
        bg="bg-purple"
        shapes={[
          ['quarters', 'text-pink'],
          ['ring', 'text-yellow'],
        ]}
      />
      <section aria-label="Timeline" className="overflow-hidden px-6 py-16 sm:py-24 sm:px-12 md:py-36">
        <Timeline items={timeline.milestones} />
      </section>
      <section id="memories" aria-labelledby="memories-heading" className="mx-auto max-w-[1400px] scroll-mt-28 px-6 pb-16 sm:pb-28 sm:px-12">
        <p className="eyebrow mb-5">GYANOBA · Parents · Teachers</p>
        <h2 id="memories-heading" className="text-[2.7rem] font-semibold leading-[1.04] tracking-[-0.03em] text-navy sm:text-6xl">
          <T k="memories.title" />
        </h2>
        <p className="mb-14 mt-6 max-w-2xl text-[17px] leading-[1.8] text-ink"><L en={timeline.memoriesIntro} hi={timeline.memoriesIntroHi} /></p>
        <MemoryWall memories={timeline.memories} />
      </section>
    </>
  );
}
