'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useLang, usePick } from '@/components/i18n/LangProvider';
import { formatDate } from '@/lib/dates';

export type StoryCard = { slug: string; title: string; titleHi?: string; date: string; category: string; cover: string; excerpt: string; excerptHi?: string; minutes: number };

const tints = ['bg-blue', 'bg-coral', 'bg-green', 'bg-purple', 'bg-pink', 'bg-yellow'];

function Card({ s, k, big = false }: { s: StoryCard; k: number; big?: boolean }) {
  const pick = usePick();
  return (
    <Link href={`/stories/${s.slug}`} className={`group flex h-full flex-col bg-white ${big ? 'lg:grid lg:grid-cols-[1.3fr_1fr]' : ''}`}>
      <div className={`relative overflow-hidden ${big ? 'aspect-[16/10] lg:aspect-auto lg:min-h-[460px]' : 'aspect-[16/10]'}`}>
        <Image src={s.cover || '/3.webp'} alt="" fill sizes={big ? '(min-width:1024px) 60vw, 100vw' : '(min-width:1024px) 33vw, 100vw'} className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-110" />
        <span className={`absolute inset-0 origin-bottom scale-y-0 opacity-50 mix-blend-multiply transition-transform duration-700 ease-[cubic-bezier(.77,0,.175,1)] group-hover:scale-y-100 ${tints[k % tints.length]}`} />
        <span className="absolute left-5 top-5 rounded-full bg-white px-3 py-1 text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-navy">{s.category}</span>
      </div>
      <div className={`flex flex-1 flex-col border border-t-0 border-navy/10 p-7 ${big ? 'lg:justify-center lg:border-l-0 lg:border-t lg:p-12' : ''}`}>
        <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-blue">
          {formatDate(s.date)} · {s.minutes} min
        </p>
        <h3 className={`mt-3 font-semibold leading-tight tracking-tight text-navy ${big ? 'text-[2rem] lg:text-[2.6rem]' : 'text-[1.45rem]'}`}>{pick(s.title, s.titleHi)}</h3>
        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-ink">{pick(s.excerpt, s.excerptHi)}</p>
        <ArrowUpRight className="mt-6 text-navy transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
      </div>
    </Link>
  );
}

/** Story grid; the full list (with filters) puts the newest story in a large feature card. */
export default function StoryCards({ stories, filters = false }: { stories: StoryCard[]; filters?: boolean }) {
  const { t } = useLang();
  const [cat, setCat] = useState('');
  const cats = Array.from(new Set(stories.map((s) => s.category).filter(Boolean)));
  const shown = stories.filter((s) => !cat || s.category === cat);
  const [lead, ...rest] = filters ? shown : [];
  const grid = filters ? rest : shown;
  return (
    <div>
      {filters && cats.length > 1 && (
        <div className="mb-10 flex flex-wrap gap-2">
          {['', ...cats].map((c) => (
            <button key={c || 'all'} aria-pressed={cat === c} onClick={() => setCat(c)} className={`rounded-full border-2 px-5 py-2 text-[13px] font-semibold transition-colors ${cat === c ? 'border-navy bg-navy text-white' : 'border-navy/15 text-navy hover:border-navy'}`}>
              {c || t('common.all')}
            </button>
          ))}
        </div>
      )}
      {lead && (
        <motion.div key={lead.slug} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <Card s={lead} k={0} big />
        </motion.div>
      )}
      <ul className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${filters ? '' : 'm-swipe'}`}>
        <AnimatePresence initial={false}>
          {grid.map((s, k) => (
            <motion.li key={s.slug} layout initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} exit={{ opacity: 0 }} transition={{ duration: 0.6, delay: (k % 3) * 0.08 }}>
              <Card s={s} k={k + 1} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
