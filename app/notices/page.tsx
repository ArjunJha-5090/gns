import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/site/PageHero';
import NoticeBoard from '@/components/site/NoticeBoard';
import { notices } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Notice Board — Gyan Niketan School, Patna',
  description: 'Circulars, announcements and important updates for parents and students of Gyan Niketan School, Patna.',
};

export default function NoticesPage() {
  return (
    <>
      <PageHero
        title="Notice Board"
        titleKey="notices.title"
        eyebrow="Parents & students"
        intro="Circulars, announcements and important updates for parents and students."
        bg="bg-yellow"
        fg="text-navy"
        shapes={[
          ['chevrons', 'text-blue'],
          ['ring', 'text-coral'],
        ]}
      />
      <section className="mx-auto max-w-[1100px] px-6 py-20 sm:px-12 md:py-28">
        <NoticeBoard items={notices} />
        <p className="mt-12 text-[15px] text-ink">
          Looking for dates? See the <Link href="/calendar" className="font-semibold text-blue hover:underline">academic calendar</Link> and{' '}
          <Link href="/news-events" className="font-semibold text-blue hover:underline">upcoming events</Link>.
        </p>
      </section>
    </>
  );
}
