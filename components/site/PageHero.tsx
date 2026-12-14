'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import Shape, { type ShapeName } from '@/components/Shape';
import { useLang, usePick } from '@/components/i18n/LangProvider';
import type { Key } from '@/lib/i18n';
import JsonLd from '@/components/site/JsonLd';
import { siteUrl } from '@/lib/site-url';

type Props = {
  title: string;
  titleHi?: string;
  titleKey?: Key;
  eyebrow?: string;
  eyebrowHi?: string;
  intro?: string;
  introHi?: string;
  bg?: string;
  fg?: string;
  shapes?: [ShapeName, string][];
};

/** Colour-block hero shared by inner pages, in the style of the homepage. */
export default function PageHero({
  title,
  titleHi,
  titleKey,
  eyebrow,
  eyebrowHi,
  intro,
  introHi,
  bg = 'bg-blue',
  fg = 'text-white',
  shapes = [
    ['quarters', 'text-yellow'],
    ['circle', 'text-pink'],
  ],
}: Props) {
  const { t } = useLang();
  const pick = usePick();
  const heading = titleKey ? t(titleKey) : pick(title, titleHi);
  const light = fg === 'text-white';
  const path = usePathname() || '/';
  return (
    <section className="frame pt-[88px] md:pt-[120px]">
      <div className={`relative isolate overflow-hidden px-6 pb-14 sm:pb-20 pt-16 sm:px-12 md:pb-28 md:pt-24 lg:px-[8%] ${bg} ${fg}`}>
        <motion.div
          aria-hidden
          initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className={`absolute -right-16 -top-16 -z-10 h-56 w-56 md:h-[340px] md:w-[340px] ${shapes[0][1]}`}
        >
          <Shape name={shapes[0][0]} className="h-full w-full" />
        </motion.div>
        {shapes[1] && (
          <motion.div
            aria-hidden
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1.1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute -bottom-10 right-[22%] -z-10 hidden h-28 w-28 md:block ${shapes[1][1]}`}
          >
            <Shape name={shapes[1][0]} className="h-full w-full" />
          </motion.div>
        )}
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
              { '@type': 'ListItem', position: 2, name: heading, item: `${siteUrl}${path.endsWith('/') ? path : `${path}/`}` },
            ],
          }}
        />
        <nav aria-label="Breadcrumb" className={`mb-8 flex items-center gap-2 text-[13px] font-medium ${light ? 'text-white' : 'text-navy'}`}>
          <Link href="/" className="hover:underline">{t('common.home')}</Link>
          <ChevronRight size={14} />
          <span aria-current="page">{heading}</span>
        </nav>
        {eyebrow && <p className={`eyebrow mb-5 ${light ? 'eyebrow--light' : '!text-navy'}`}>{pick(eyebrow, eyebrowHi)}</p>}
        <h1
          className="hero-rise max-w-4xl text-[2.8rem] font-semibold leading-[1] tracking-[-0.04em] sm:text-6xl lg:text-[5.4rem]"
        >
          {heading}
        </h1>
        {intro && (
          <p
            style={{ animationDelay: '120ms' }}
            className={`hero-rise mt-8 max-w-2xl text-[17px] leading-[1.8] ${light ? 'text-white' : 'text-navy'}`}
          >
            {pick(intro, introHi)}
          </p>
        )}
      </div>
    </section>
  );
}
