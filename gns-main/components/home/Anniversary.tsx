'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { animate, motion, useInView, useScroll, useTransform } from 'framer-motion';
import Shape from '@/components/Shape';
import Magnetic from '@/components/fx/Magnetic';
import { T } from '@/components/i18n/LangProvider';

/** Big "40" that counts up and parallaxes; links to the anniversary page. */
export default function Anniversary() {
  const ref = useRef<HTMLElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-20% 0px' });
  const [done, setDone] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['18%', '-18%']);
  const spin = useTransform(scrollYProgress, [0, 1], [-60, 120]);

  useEffect(() => {
    if (!inView || !num.current) return;
    const c = animate(0, 40, {
      duration: 2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (num.current) num.current.textContent = String(Math.round(v));
      },
      onComplete: () => setDone(true),
    });
    return () => c.stop();
  }, [inView]);

  return (
    <section ref={ref} aria-labelledby="anniv-heading" className="frame">
      <div className="relative isolate grid overflow-hidden bg-purple text-white lg:grid-cols-[1.1fr_1fr]">
        <motion.div style={{ rotate: spin }} className="absolute -left-20 -top-20 -z-10 h-72 w-72 text-pink/60" aria-hidden>
          <Shape name="quarters" className="h-full w-full" />
        </motion.div>
        <div className="relative flex items-center justify-center px-6 pt-16 lg:py-24">
          <motion.p style={{ y }} className="relative select-none font-semibold leading-[0.8] tracking-[-0.08em]" aria-hidden>
            <span ref={num} className="text-[42vw] lg:text-[22vw]">0</span>
            <motion.span
              className="absolute -right-4 top-[8%] rounded-full bg-yellow px-4 py-2 text-[14px] font-semibold uppercase tracking-[0.2em] text-navy md:text-[16px]"
              initial={{ scale: 0, rotate: -30 }}
              animate={done ? { scale: 1, rotate: 8 } : {}}
              transition={{ type: 'spring', stiffness: 260, damping: 12 }}
            >
              <T k="anniv.years" />
            </motion.span>
          </motion.p>
        </div>
        <div className="px-6 pb-14 sm:pb-20 pt-6 sm:px-12 lg:py-28 lg:pr-[12%]">
          <p className="eyebrow eyebrow--light mb-6"><T k="anniv.eyebrow" /></p>
          <h2 id="anniv-heading" className="text-[2.7rem] font-semibold leading-[1.02] tracking-[-0.03em] sm:text-6xl">
            <T k="anniv.title" />
          </h2>
          <p className="mt-8 max-w-md text-[17px] leading-[1.8] text-white/85"><T k="anniv.text" /></p>
          <Magnetic>
            <Link href="/40-years" className="btn-primary mt-10 !border-yellow !bg-yellow !text-navy hover:!bg-white">
              <T k="anniv.cta" />
            </Link>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
