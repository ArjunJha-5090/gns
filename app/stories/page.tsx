import type { Metadata } from 'next';
import { Rss } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import StoryCards from '@/components/site/StoryCards';
import { allStories, toCard } from '@/lib/stories';
import { seo } from '@/lib/seo';

const base = seo({
  title: 'GNS Stories — News and Campus Life at Gyan Niketan School, Patna',
  description: 'Stories from Gyan Niketan School, Patna: events, achievements, student projects, trips and practical advice for parents choosing a CBSE school.',
  path: '/stories',
});
export const metadata: Metadata = {
  ...base,
  alternates: { ...base.alternates, types: { 'application/rss+xml': '/stories/rss.xml' } },
};

export default function StoriesPage() {
  const stories = allStories();
  return (
    <>
      <PageHero
        title="GNS Stories"
        titleHi="GNS कहानियाँ"
        eyebrow="From our campus"
        intro="Events, achievements, classroom projects, trips — and practical advice for parents."
        introHi="कार्यक्रम, उपलब्धियाँ, कक्षा परियोजनाएँ, यात्राएँ — और अभिभावकों के लिए उपयोगी सलाह।"
        bg="bg-navy"
        shapes={[
          ['clover', 'text-yellow'],
          ['triangle', 'text-coral'],
        ]}
      />
      <section className="mx-auto max-w-[1400px] px-6 py-14 sm:py-20 sm:px-12 md:py-28">
        {stories.length ? <StoryCards stories={stories.map(toCard)} filters /> : <p className="text-ink">No stories yet.</p>}
        <a href="/stories/rss.xml" className="mt-14 inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.18em] text-ink hover:text-blue">
          <Rss size={15} /> RSS feed
        </a>
      </section>
    </>
  );
}
