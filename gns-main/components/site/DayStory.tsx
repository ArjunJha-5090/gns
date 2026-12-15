'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useMotionValueEvent, useScroll, AnimatePresence } from 'framer-motion';
import { paletteBg } from '@/lib/palette';
import type { DayInLife } from '@/lib/content';

/** Scroll story: a sticky picture that changes as each moment of the day scrolls past. */
export default function DayStory({ day }: { day: DayInLife }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start center', 'end center'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const n = Math.min(day.moments.length - 1, Math.max(0, Math.floor(v * day.moments.length)));
    setI(n);
  });
  const m = day.moments[i];

  return (
    <div ref={ref} className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="hidden lg:block">
        <div className="sticky top-[14vh] h-[72vh] overflow-hidden">
          <AnimatePresence initial={false}>
            <motion.div
              key={i}
              initial={{ clipPath: 'inset(100% 0 0 0)' }}
              animate={{ clipPath: 'inset(0% 0 0 0)' }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: [0.77, 0, 0.175, 1] }}
              className="absolute inset-0"
            >
              {m?.image && <Image src={m.image} alt="" fill sizes="50vw" className="object-cover" />}
              <span className={`absolute bottom-0 left-0 px-6 py-4 text-[2.6rem] font-light tracking-[-0.04em] ${paletteBg[m?.color] ?? 'bg-yellow'} ${m?.color === 'yellow' || m?.color === 'pink' ? 'text-navy' : 'text-white'}`}>
                {m?.time}
              </span>
            </motion.div>
          </AnimatePresence>
          <div className="absolute right-4 top-4 flex flex-col gap-2" aria-hidden>
            {day.moments.map((_, k) => (
              <span key={k} className={`h-2 w-2 rounded-full transition-all ${k === i ? 'h-6 bg-white' : 'bg-white/50'}`} />
            ))}
          </div>
        </div>
      </div>

      <ol>
        {day.moments.map((mo, k) => (
          <li key={mo.title} className="flex min-h-[70vh] flex-col justify-center py-10 lg:min-h-[80vh]">
            <div className="relative mb-6 aspect-[4/3] overflow-hidden lg:hidden">
              {mo.image && <Image src={mo.image} alt="" fill sizes="100vw" className="object-cover" />}
            </div>
            <span className={`mb-6 inline-block w-fit px-4 py-1.5 text-[13px] font-semibold uppercase tracking-[0.2em] ${paletteBg[mo.color] ?? 'bg-yellow'} ${mo.color === 'yellow' || mo.color === 'pink' ? 'text-navy' : 'text-white'}`}>
              {mo.time}
            </span>
            <motion.h2
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ margin: '-30% 0px' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className={`text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-[3.6rem] ${k === i ? 'text-navy' : 'text-navy/30'} transition-colors duration-500`}
            >
              {mo.title}
            </motion.h2>
            <p className="mt-6 max-w-lg text-[18px] leading-[1.8] text-ink">{mo.desc}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
