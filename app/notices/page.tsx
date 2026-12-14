import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/site/PageHero';
import NoticeBoard from '@/components/site/NoticeBoard';
import { notices } from '@/lib/content';
import { NotifyButton } from '@/components/site/NoticeWatcher';
import { seo } from '@/lib/seo';

export const metadata: Metadata = seo({
  title: 'Notice Board — Gyan Niketan School, Patna',
  description: 'Circulars, announcements and important updates for parents and students of Gyan Niketan School, Patna.',
  path: '/notices',
});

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
      <section className="mx-auto max-w-[1100px] px-6 py-14 sm:py-20 sm:px-12 md:py-28">
        <div className="mb-12 flex flex-col gap-6 border-b border-navy/10 pb-10 sm:flex-row sm:items-start sm:justify-between">
          <p className="max-w-md text-[17px] leading-relaxed text-ink">Never miss a circular — turn on alerts and we’ll notify this device when a new notice is posted.</p>
          <NotifyButton />
        </div>
        <NoticeBoard items={notices} builtOn={new Date().toISOString().slice(0, 10)} />
        <p className="mt-12 text-[15px] text-ink">
          Looking for dates? See the <Link href="/calendar" className="font-semibold text-blue hover:underline">academic calendar</Link> and{' '}
          <Link href="/news-events" className="font-semibold text-blue hover:underline">upcoming events</Link>.
        </p>
      </section>
    </>
  );
}
