import type { Metadata } from 'next';
import PageHero from '@/components/site/PageHero';
import GalleryAlbums from '@/components/site/GalleryAlbums';
import { gallery, settings } from '@/lib/content';
import { seo } from '@/lib/seo';

export const metadata: Metadata = seo({
  title: 'Gallery — Gyan Niketan School, Patna',
  description: 'Photo albums and videos of campus life, events, activities and achievements at Gyan Niketan School, Patna.',
  path: '/gallery',
});

export default function GalleryPage() {
  return (
    <>
      <PageHero
        title="Gallery"
        titleKey="gallery.title"
        eyebrow="Moments"
        intro="Classrooms, labs, celebrations and everyday moments from life at Gyan Niketan."
        bg="bg-yellow"
        fg="text-navy"
        shapes={[
          ['flower', 'text-pink'],
          ['bowtie', 'text-blue'],
        ]}
      />
      <section className="mx-auto max-w-[1400px] px-6 py-14 sm:py-20 sm:px-12 md:py-28">
        <GalleryAlbums gallery={gallery} />
        <p className="mt-16 text-[15px] text-ink">
          More on{' '}
          <a href={settings.social.instagram} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue hover:underline">Instagram</a> and{' '}
          <a href={settings.social.youtube} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue hover:underline">YouTube</a>.
        </p>
      </section>
    </>
  );
}
