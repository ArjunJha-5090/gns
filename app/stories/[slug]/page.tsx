import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Markdown from '@/components/site/Markdown';
import StoryCards from '@/components/site/StoryCards';
import ShareButtons from '@/components/site/ShareButtons';
import JsonLd from '@/components/site/JsonLd';
import { L, LangSwitch } from '@/components/i18n/LangProvider';
import { allStories, getStory, readingTime, toCard } from '@/lib/stories';
import { formatDate } from '@/lib/dates';
import { siteUrl } from '@/lib/site-data';
import { seo } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return allStories().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = getStory(slug);
  if (!s) return {};
  return seo({
    title: `${s.title} — GNS Stories`,
    description: s.excerpt,
    path: `/stories/${s.slug}`,
    image: s.cover || undefined,
    type: 'article',
    publishedTime: s.date,
  });
}

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getStory(slug);
  if (!s) notFound();
  const more = allStories().filter((x) => x.slug !== slug).slice(0, 3);
  return (
    <article>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: s.title,
          datePublished: s.date,
          image: s.cover ? siteUrl + s.cover : undefined,
          author: { '@type': 'Organization', name: s.author || 'Gyan Niketan School' },
          publisher: { '@type': 'Organization', name: 'Gyan Niketan School', logo: { '@type': 'ImageObject', url: siteUrl + '/logo.png' } },
          description: s.excerpt,
          mainEntityOfPage: `${siteUrl}/stories/${s.slug}/`,
        }}
      />
      <header className="mx-auto max-w-[900px] px-6 pb-12 pt-[130px] sm:px-12 md:pt-[170px]">
        <Link href="/stories" className="inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.18em] text-ink hover:text-blue">
          <ArrowLeft size={15} /> GNS Stories
        </Link>
        <p className="mt-10 text-[12px] font-semibold uppercase tracking-[0.2em] text-blue">
          {s.category} · {formatDate(s.date)} · {readingTime(s)} min
        </p>
        <h1 className="mt-4 text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.035em] text-navy sm:text-6xl">
          <L en={s.title} hi={s.titleHi} />
        </h1>
        <p className="mt-6 text-[19px] leading-[1.7] text-ink">
          <L en={s.excerpt} hi={s.excerptHi} />
        </p>
        <p className="mt-6 text-[14px] text-ink">{s.author}</p>
      </header>
      {s.cover && (
        <div className="frame">
          <div className="relative aspect-[16/8] overflow-hidden">
            <Image src={s.cover} alt="" fill preload sizes="100vw" className="object-cover" />
          </div>
        </div>
      )}
      <div className="mx-auto max-w-[760px] px-6 py-16 text-[18px] leading-[1.85] text-ink sm:px-12 md:py-24">
        <LangSwitch en={<Markdown text={s.body} />} hi={s.bodyHi?.trim() ? <Markdown text={s.bodyHi} /> : undefined} />
        <ShareButtons title={s.title} path={`/stories/${s.slug}/`} />
      </div>
      {more.length > 0 && (
        <section aria-labelledby="more-heading" className="bg-mist px-6 py-14 sm:py-20 sm:px-12 md:py-28">
          <div className="mx-auto max-w-[1400px]">
            <h2 id="more-heading" className="mb-10 text-[2.2rem] font-semibold tracking-[-0.03em] text-navy sm:text-5xl">More stories</h2>
            <StoryCards stories={more.map(toCard)} />
          </div>
        </section>
      )}
    </article>
  );
}
