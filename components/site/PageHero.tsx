'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import Shape, { type ShapeName } from '@/components/Shape';
import { useLang } from '@/components/i18n/LangProvider';
import type { Key } from '@/lib/i18n';

type Props = {
  title: string;
  titleKey?: Key;
  eyebrow?: string;
  intro?: string;
  bg?: string;
  fg?: string;
  shapes?: [ShapeName, string][];
};

/** Colour-block hero shared by inner pages, in the style of the homepage. */
export default function PageHero({
  title,
  titleKey,
  eyebrow,
  intro,
  bg = 'bg-blue',
  fg = 'text-white',
  shapes = [
    ['quarters', 'text-yellow'],
    ['circle', 'text-pink'],
  ],
}: Props) {
  const { t } = useLang();
  const heading = titleKey ? t(titleKey) : title;
  const light = fg === 'text-white';
  return (
    <section className="frame pt-[88px] md:pt-[120px]">
      <div className={`relative isolate overflow-hidden px-6 pb-20 pt-16 sm:px-12 md:pb-28 md:pt-24 lg:px-[8%] ${bg} ${fg}`}>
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
        <nav aria-label="Breadcrumb" className={`mb-8 flex items-center gap-2 text-[13px] font-medium ${light ? 'text-white/75' : 'text-navy/70'}`}>
          <Link href="/" className="hover:underline">{t('common.home')}</Link>
          <ChevronRight size={14} />
          <span aria-current="page">{heading}</span>
        </nav>
        {eyebrow && <p className={`eyebrow mb-5 ${light ? 'eyebrow--light' : ''}`}>{eyebrow}</p>}
        <motion.h1
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl text-[2.8rem] font-semibold leading-[1] tracking-[-0.04em] sm:text-6xl lg:text-[5.4rem]"
        >
          {heading}
        </motion.h1>
        {intro && (
          <motion.p
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className={`mt-8 max-w-2xl text-[17px] leading-[1.8] ${light ? 'text-white/85' : 'text-navy/80'}`}
          >
            {intro}
          </motion.p>
        )}
      </div>
    </section>
  );
}
