'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import Shape, { type ShapeName } from '@/components/Shape';
import { usePick } from '@/components/i18n/LangProvider';
import { paletteBg, paletteText } from '@/lib/palette';

/** Darker shades of the light palette colours so big text on white stays readable. */
const strong: Record<string, string> = { green: 'text-[#008a59]', yellow: 'text-[#a87400]', pink: 'text-[#d02f7a]' };
import type { Timeline as TL } from '@/lib/content';

const shapes: ShapeName[] = ['circle', 'quarters', 'chevronUp', 'clover', 'ring', 'pyramid', 'leaf', 'steps'];
const ease = [0.16, 1, 0.3, 1] as const;

/** Scroll-driven timeline: a line fills as you scroll, each milestone wipes in from its side. */
export default function Timeline({ items }: { items: TL['milestones'] }) {
  const ref = useRef<HTMLOListElement>(null);
  const pick = usePick();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.6'] });
  const fill = useSpring(useTransform(scrollYProgress, [0, 1], ['0%', '100%']), { stiffness: 120, damping: 30 });

  return (
    <ol ref={ref} className="relative mx-auto max-w-[1300px]">
      {/* the line */}
      <span aria-hidden className="absolute bottom-0 left-[22px] top-0 w-[3px] bg-navy/10 md:left-1/2 md:-translate-x-1/2">
        <motion.span style={{ height: fill }} className="block w-full bg-gradient-to-b from-blue via-purple to-coral" />
      </span>

      {items.map((m, k) => {
        const left = k % 2 === 0;
        return (
          <li key={m.year + m.title} className="relative grid pb-14 sm:pb-20 pl-16 md:grid-cols-2 md:gap-20 md:pb-32 md:pl-0">
            {/* dot */}
            <motion.span
              aria-hidden
              className={`absolute left-[10px] top-2 h-7 w-7 rounded-full border-4 border-white shadow md:left-1/2 md:-translate-x-1/2 ${paletteBg[m.color] ?? 'bg-blue'}`}
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, margin: '-30% 0px' }}
              transition={{ type: 'spring', stiffness: 300, damping: 15 }}
            />
            <motion.div
              className={left ? 'md:pr-4 md:text-right' : 'md:col-start-2 md:pl-4'}
              initial={{ opacity: 0, x: left ? -60 : 60 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-20% 0px' }}
              transition={{ duration: 0.9, ease }}
            >
              <p className={`font-semibold leading-none tracking-[-0.05em] ${m.year.length > 5 ? 'text-[2.8rem] md:text-[4rem]' : 'text-[4.2rem] md:text-[6.5rem]'} ${strong[m.color] ?? paletteText[m.color] ?? 'text-blue'}`}>{m.year}</p>
              <h3 className="mt-4 text-[1.8rem] font-semibold leading-tight tracking-tight text-navy md:text-[2.2rem]">{pick(m.title, m.titleHi)}</h3>
              <p className={`mt-4 max-w-md text-[16px] leading-[1.8] text-ink ${left ? 'md:ml-auto' : ''}`}>{pick(m.text, m.textHi)}</p>
            </motion.div>
            {m.image && (
              <motion.div
                className={`relative mt-8 aspect-[4/3] md:mt-0 ${left ? 'md:col-start-2 md:row-start-1' : 'md:col-start-1 md:row-start-1'}`}
                initial="hide"
                whileInView="show"
                viewport={{ once: true, margin: '-15% 0px' }}
              >
                <motion.div
                  className="absolute inset-0 overflow-hidden"
                  variants={{ hide: { clipPath: left ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' }, show: { clipPath: 'inset(0% 0% 0% 0%)' } }}
                  transition={{ duration: 1.1, ease: [0.77, 0, 0.175, 1] }}
                >
                  <motion.div className="absolute inset-0" variants={{ hide: { scale: 1.3 }, show: { scale: 1 } }} transition={{ duration: 1.6, ease }}>
                    <Image src={m.image} alt="" fill sizes="(min-width:768px) 45vw, 90vw" className="object-cover" />
                  </motion.div>
                </motion.div>
                <Shape name={shapes[k % shapes.length]} className={`absolute -bottom-6 ${left ? '-left-6' : '-right-6'} h-16 w-16 md:h-24 md:w-24 ${paletteText[m.color] ?? 'text-yellow'}`} />
              </motion.div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
