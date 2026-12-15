import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHero from '@/components/site/PageHero';
import Blocks from '@/components/site/Blocks';
import type { ShapeName } from '@/components/Shape';
import { getPage, pageSlugs } from '@/lib/pages';
import { LangSwitch } from '@/components/i18n/LangProvider';
import { seo } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return pageSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getPage(slug);
  if (!p) return {};
  return seo({ title: p.seoTitle || `${p.title} — Gyan Niketan School, Patna`, description: p.seoDescription || p.hero?.intro, path: `/${p.slug}` });
}

const heroStyle: Record<string, { bg: string; fg: string; shapes: [ShapeName, string][] }> = {
  blue: { bg: 'bg-blue', fg: 'text-white', shapes: [['quarters', 'text-yellow'], ['circle', 'text-pink']] },
  navy: { bg: 'bg-navy', fg: 'text-white', shapes: [['chevrons', 'text-green'], ['ring', 'text-yellow']] },
  purple: { bg: 'bg-purple', fg: 'text-white', shapes: [['bowtie', 'text-pink'], ['circle', 'text-yellow']] },
  green: { bg: 'bg-green', fg: 'text-navy', shapes: [['steps', 'text-yellow'], ['circle', 'text-blue']] },
  coral: { bg: 'bg-coral', fg: 'text-navy-deep', shapes: [['clover', 'text-yellow'], ['triangle', 'text-navy']] },
  pink: { bg: 'bg-pink', fg: 'text-navy', shapes: [['quarters', 'text-purple'], ['chevrons', 'text-yellow']] },
  yellow: { bg: 'bg-yellow', fg: 'text-navy', shapes: [['pyramid', 'text-coral'], ['ring', 'text-blue']] },
};

export default async function ContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getPage(slug);
  if (!p) notFound();
  const h = heroStyle[p.hero?.color] ?? heroStyle.blue;
  return (
    <>
      <PageHero title={p.title} titleHi={p.hi?.title} eyebrow={p.hero?.eyebrow} eyebrowHi={p.hi?.eyebrow} intro={p.hero?.intro} introHi={p.hi?.intro} bg={h.bg} fg={h.fg} shapes={h.shapes} />
      <LangSwitch en={<Blocks blocks={p.blocks} />} hi={p.hi?.blocks?.length ? <Blocks blocks={p.hi.blocks} /> : undefined} />
    </>
  );
}
