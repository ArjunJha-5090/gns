import type { Metadata } from 'next';
import PageHero from '@/components/site/PageHero';
import CampusMap from '@/components/site/CampusMap';
import { campus } from '@/lib/content';
import { seo } from '@/lib/seo';

export const metadata: Metadata = seo({
  title: 'Campus Tour — Gyan Niketan School, Patna',
  description: 'Take a virtual tour of the Gyan Niketan School campus in Patna: classrooms, science labs, STEM lab, library, sports ground, hostel and auditorium.',
  path: '/campus-tour',
});

export default function CampusTourPage() {
  return (
    <>
      <PageHero
        title="Campus Tour"
        titleKey="tour.title"
        eyebrow="Explore"
        intro={campus.intro}
        bg="bg-green"
        shapes={[
          ['pyramid', 'text-yellow'],
          ['leaf', 'text-blue'],
        ]}
      />
      <section className="mx-auto max-w-[1400px] px-6 py-14 sm:py-20 sm:px-12 md:py-28">
        <CampusMap campus={campus} />
      </section>
    </>
  );
}
