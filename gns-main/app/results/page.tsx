import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Trophy } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import Reveal from '@/components/Reveal';
import Shape from '@/components/Shape';
import { results } from '@/lib/content';
import { seo } from '@/lib/seo';

export const metadata: Metadata = seo({
  title: 'Results & Achievers — Gyan Niketan School, Patna',
  description: results.intro,
  path: '/results',
});

const cardBg = ['bg-blue text-white', 'bg-pink text-navy', 'bg-green text-navy', 'bg-yellow text-navy', 'bg-purple text-white', 'bg-coral text-navy-deep'];

export default function ResultsPage() {
  const years = [...results.years].sort((a, b) => b.year.localeCompare(a.year));
  return (
    <>
      <PageHero
        title="Results & Achievers"
        titleKey="results.title"
        eyebrow="Academic excellence"
        intro={results.intro}
        bg="bg-navy"
        shapes={[
          ['chevronUp', 'text-yellow'],
          ['ring', 'text-pink'],
        ]}
      />
      <section className="mx-auto grid max-w-[1400px] gap-4 px-6 py-16 sm:grid-cols-2 sm:px-12 lg:grid-cols-4">
        {results.highlights.map((h, i) => (
          <Reveal key={h.label} delay={i * 0.08}>
            <div className={`relative overflow-hidden p-8 ${cardBg[i % cardBg.length]}`}>
              <Shape name="steps" className="absolute -right-3 -top-3 h-20 w-20 opacity-30" />
              <p className="text-[3.6rem] font-light leading-none tracking-[-0.05em]">{h.value}</p>
              <p className="mt-4 text-[1.05rem]">{h.label}</p>
            </div>
          </Reveal>
        ))}
      </section>

      <section className="mx-auto max-w-[1400px] px-6 pb-16 sm:pb-28 sm:px-12">
        {years.length === 0 ? (
          <div className="flex flex-col items-start gap-6 bg-mist p-10 md:p-16">
            <Trophy className="text-yellow" size={48} />
            <p className="max-w-xl text-[1.4rem] font-semibold leading-snug text-navy">Board results and toppers will be published here soon.</p>
            <Link href="/news-events" className="btn-outline">Latest news</Link>
          </div>
        ) : (
          <div className="space-y-20">
            {years.map((y) => (
              <div key={`${y.year}-${y.className}`}>
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-navy/15 pb-5">
                  <h2 className="text-[2.2rem] font-semibold tracking-[-0.03em] text-navy sm:text-5xl">
                    {y.className} · {y.year}
                  </h2>
                  {y.passRate && <p className="text-[1.1rem] font-semibold text-green">{y.passRate} pass rate</p>}
                </div>
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {y.toppers.map((tp, i) => (
                    <li key={tp.name + i}>
                      <Reveal delay={(i % 4) * 0.07} y={40}>
                        <div className="group border border-navy/10 bg-white">
                          <div className={`relative aspect-[4/3] overflow-hidden ${cardBg[i % cardBg.length]}`}>
                            {tp.photo ? (
                              <Image src={tp.photo} alt={tp.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                            ) : (
                              <span className="flex h-full items-center justify-center text-[5rem] font-light tracking-[-0.05em]">
                                {tp.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                              </span>
                            )}
                            {i < 3 && (
                              <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-navy">#{i + 1}</span>
                            )}
                          </div>
                          <div className="p-6">
                            <p className="text-[2rem] font-light tracking-[-0.04em] text-blue">{tp.score}</p>
                            <h3 className="mt-1 text-[1.15rem] font-semibold text-navy">{tp.name}</h3>
                            {tp.stream && <p className="mt-1 text-[13px] text-ink">{tp.stream}</p>}
                          </div>
                        </div>
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
