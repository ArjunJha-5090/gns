import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/site/PageHero';
import DayStory from '@/components/site/DayStory';
import { dayInLife } from '@/lib/content';
import { seo } from '@/lib/seo';
import { applyLink } from '@/lib/apply';

export const metadata: Metadata = seo({
  title: 'A Day at Gyan Niketan — Gyan Niketan School, Patna',
  description: dayInLife.intro,
  path: '/a-day-at-gyan-niketan',
});

export default function DayPage() {
  return (
    <>
      <PageHero
        title="A Day at Gyan Niketan"
        titleKey="day.title"
        eyebrow="Scroll through the day"
        intro={dayInLife.intro}
        bg="bg-pink"
        fg="text-navy"
        shapes={[
          ['circle', 'text-yellow'],
          ['arch', 'text-purple'],
        ]}
      />
      <section className="mx-auto max-w-[1400px] px-6 py-10 sm:px-12">
        <DayStory day={dayInLife} />
      </section>
      <section className="frame">
        <div className="bg-yellow px-6 py-16 sm:py-24 text-center sm:px-12">
          <h2 className="text-[2.4rem] font-semibold tracking-[-0.03em] text-navy sm:text-5xl">Come and see it for yourself</h2>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <a {...applyLink} className="btn-primary !border-navy !bg-navy">Apply now</a>
            <Link href="/campus-tour" className="btn-outline !border-navy">Take the campus tour</Link>
          </div>
        </div>
      </section>
      <div className="h-24" />
    </>
  );
}
