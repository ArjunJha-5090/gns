'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import Shape, { type ShapeName } from '@/components/Shape';

type Pillar = { title: string; text: string; hex: string; bg: string; accent: string; shape: ShapeName; img: string };

const pillars: Pillar[] = [
  {
    title: 'Holistic Growth',
    text: 'We nurture every dimension of a child — academic, physical, emotional and social — so that each student discovers and explores their full potential.',
    hex: '#00b273',
    bg: 'bg-green',
    accent: 'text-yellow',
    shape: 'leaf',
    img: '/aryan-class.webp',
  },
  {
    title: 'Rooted in Values',
    text: 'Our education is grounded in Indian culture and moral values. We shape responsible, compassionate citizens who carry their heritage with pride.',
    hex: '#0064ec',
    bg: 'bg-blue',
    accent: 'text-yellow',
    shape: 'chevronUp',
    img: '/gy.webp',
  },
  {
    title: 'Academic Excellence',
    text: 'A result-oriented CBSE curriculum taught by competent faculty, with Science, Commerce, Humanities and Vocational streams at Senior Secondary.',
    hex: '#861fce',
    bg: 'bg-purple',
    accent: 'text-pink',
    shape: 'quarters',
    img: '/books.webp',
  },
  {
    title: 'Future-Ready Skills',
    text: 'Smart classrooms and a dedicated STEM lab with robotics, coding and AI build the confidence and creativity the 21st century demands.',
    hex: '#ff3d37',
    bg: 'bg-coral',
    accent: 'text-yellow',
    shape: 'ring',
    img: '/smart.webp',
  },
];

const N = pillars.length;
const ease = [0.22, 1, 0.36, 1] as const;

/** Title that rises word by word out of a mask. */
function MaskedTitle({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(' ').map((w, k) => (
        <span key={k} aria-hidden className="mr-[0.25em] inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: '110%', rotate: 4 }}
            animate={{ y: '0%', rotate: 0 }}
            exit={{ y: '-110%', rotate: -4 }}
            transition={{ duration: 0.65, delay: 0.06 * k, ease }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** One progress segment that fills as you scroll through its pillar. */
function Segment({ progress, k, active, onClick, label }: { progress: MotionValue<number>; k: number; active: boolean; onClick: () => void; label: string }) {
  const fill = useTransform(progress, [k / N, (k + 1) / N], ['0%', '100%'], { clamp: true });
  return (
    <button onClick={onClick} aria-label={label} aria-current={active ? 'step' : undefined} className="group flex flex-1 flex-col gap-3 text-left">
      <span className="relative block h-[3px] w-full overflow-hidden bg-navy/15">
        <motion.span style={{ width: fill }} className="absolute inset-y-0 left-0 bg-navy" />
      </span>
      <span className={`text-[12px] font-semibold uppercase tracking-[0.16em] transition-colors ${active ? 'text-navy' : 'text-navy/40 group-hover:text-navy/70'}`}>
        {String(k + 1).padStart(2, '0')}
        <span className="hidden xl:inline"> · {label}</span>
      </span>
    </button>
  );
}

/** Desktop: the section pins and scrolling walks through the four pillars. */
function PinnedPillars() {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.35 });

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const n = Math.min(N - 1, Math.max(0, Math.floor(v * N)));
    setI((cur) => (cur === n ? cur : n));
  });

  // Continuous, scroll-linked motion on top of the per-pillar transitions.
  const bg = useTransform(progress, pillars.map((_, k) => (k + 0.5) / N), pillars.map((p) => p.hex));
  const spin = useTransform(progress, [0, 1], [0, 270]);
  const drift = useTransform(progress, [0, 1], ['6%', '-6%']);
  const bigY = useTransform(progress, [0, 1], ['20%', '-20%']);

  const jump = (k: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const y = top + ((k + 0.5) / N) * (el.offsetHeight - window.innerHeight);
    const lenis = (window as Window & { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  };

  const p = pillars[i];

  return (
    <div ref={ref} className="relative hidden lg:block" style={{ height: `${N * 100}vh` }}>
      <div className="sticky top-0 flex h-screen items-stretch px-[15px] pb-[15px] pt-[84px]">
        <div className="grid w-full grid-cols-[48%_1fr] overflow-hidden">
          {/* Colour + image panel */}
          <motion.div style={{ backgroundColor: bg }} className="relative isolate overflow-hidden">
            {/* giant outlined number drifting behind */}
            <motion.span
              style={{ y: bigY }}
              className="pointer-events-none absolute -bottom-[6vh] -right-[2vw] -z-10 select-none text-[34vh] font-semibold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:2px_rgba(255,255,255,0.35)]"
              aria-hidden
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={i}
                  className="inline-block"
                  initial={{ y: '60%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  exit={{ y: '-60%', opacity: 0 }}
                  transition={{ duration: 0.7, ease }}
                >
                  {String(i + 1).padStart(2, '0')}
                </motion.span>
              </AnimatePresence>
            </motion.span>

            {/* image: each new pillar wipes up over the last */}
            <motion.div style={{ y: drift }} className="absolute inset-y-[16%] left-[12%] right-0">
              <AnimatePresence initial={false}>
                <motion.div
                  key={p.img + i}
                  className="absolute inset-0 overflow-hidden"
                  initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
                  animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                  exit={{ clipPath: 'inset(0% 0% 100% 0%)', transition: { duration: 0.9, ease: [0.77, 0, 0.175, 1] } }}
                  transition={{ duration: 0.9, ease: [0.77, 0, 0.175, 1] }}
                >
                  <motion.div className="absolute inset-0" initial={{ scale: 1.25 }} animate={{ scale: 1.02 }} transition={{ duration: 1.4, ease }}>
                    <Image src={p.img} alt="" fill sizes="45vw" className="object-cover" />
                  </motion.div>
                  <div className={`absolute inset-0 opacity-20 mix-blend-multiply ${p.bg}`} />
                </motion.div>
              </AnimatePresence>
            </motion.div>

            {/* pillar shape, spinning with scroll and popping on change */}
            <motion.div style={{ rotate: spin }} className="absolute left-[6%] top-[7%]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={p.shape}
                  initial={{ scale: 0, rotate: -120 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 120 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                >
                  <Shape name={p.shape} className={`h-32 w-32 xl:h-40 xl:w-40 ${p.accent}`} />
                </motion.div>
              </AnimatePresence>
            </motion.div>
            <Shape name="chevronUp" className="absolute bottom-[6%] left-[6%] h-20 w-20 text-white/25" />
          </motion.div>

          {/* Copy */}
          <div className="relative flex flex-col justify-center bg-mist px-[8%] xl:px-[10%]">
            <p className="eyebrow mb-4 !text-ink">What guides us</p>
            <h3 className="text-[3rem] font-semibold leading-[1.02] tracking-[-0.035em] text-navy xl:text-[3.6rem]">
              Four Pillars of Learning
            </h3>

            <div className="mt-[6vh] min-h-[38vh]" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={i} exit={{ opacity: 0, transition: { duration: 0.35, delay: 0.15 } }}>
                  <div className="flex items-center gap-5">
                    <motion.span
                      className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-tr-[32px] text-white ${p.bg}`}
                      initial={{ scale: 0.4, rotate: -45, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      exit={{ scale: 0.4, rotate: 45, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    >
                      <span className="text-2xl font-semibold">{i + 1}</span>
                    </motion.span>
                    <h4 className="text-[2.4rem] font-semibold leading-tight tracking-[-0.02em] text-navy xl:text-[2.8rem]">
                      <MaskedTitle text={p.title} />
                    </h4>
                  </div>
                  <motion.p
                    className="ml-[84px] mt-7 max-w-lg text-[17px] leading-[1.85] text-navy/85"
                    initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -16, filter: 'blur(6px)' }}
                    transition={{ duration: 0.6, delay: 0.18, ease }}
                  >
                    {p.text}
                  </motion.p>
                </motion.div>
              </AnimatePresence>
            </div>

            <nav aria-label="Pillars" className="mt-[4vh] flex gap-4">
              {pillars.map((pl, k) => (
                <Segment key={pl.title} k={k} progress={progress} active={k === i} label={pl.title} onClick={() => jump(k)} />
              ))}
            </nav>

            <motion.p
              animate={{ opacity: i === N - 1 ? 0 : 1 }}
              className="absolute bottom-8 right-[8%] flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.24em] text-ink"
            >
              Keep scrolling
              <motion.span animate={{ y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}>
                <ArrowDown size={16} />
              </motion.span>
            </motion.p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Mobile / tablet: stacked pillars that reveal as they scroll into view. */
function StackedPillars() {
  return (
    <ol className="space-y-4 px-[15px] lg:hidden">
      {pillars.map((p, k) => (
        <li key={p.title} className="overflow-hidden">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}>
            <motion.div
              className={`relative aspect-[16/10] overflow-hidden ${p.bg}`}
              variants={{ hidden: { clipPath: 'inset(0% 0% 100% 0%)' }, show: { clipPath: 'inset(0% 0% 0% 0%)' } }}
              transition={{ duration: 0.9, ease: [0.77, 0, 0.175, 1] }}
            >
              <motion.div className="absolute inset-y-[12%] left-[10%] right-0" variants={{ hidden: { scale: 1.2 }, show: { scale: 1 } }} transition={{ duration: 1.3, ease }}>
                <Image src={p.img} alt="" fill sizes="90vw" className="object-cover" />
              </motion.div>
              <Shape name={p.shape} className={`absolute left-[4%] top-[5%] h-16 w-16 ${p.accent}`} />
              <span className="absolute bottom-2 right-4 text-[5rem] font-semibold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.6)]">
                {String(k + 1).padStart(2, '0')}
              </span>
            </motion.div>
          </motion.div>
          <motion.div
            className="bg-mist px-6 py-8"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.7, delay: 0.15, ease }}
          >
            <h4 className="text-[1.8rem] font-semibold tracking-tight text-navy">{p.title}</h4>
            <p className="mt-3 text-[16px] leading-[1.8] text-navy/85">{p.text}</p>
          </motion.div>
        </li>
      ))}
    </ol>
  );
}

export default function FocusCarousel() {
  return (
    <section aria-labelledby="values-heading" className="pt-24 md:pt-32">
      {/* Intro */}
      <div className="frame">
        <div className="grid bg-mist lg:grid-cols-[48%_1fr]">
          <motion.div className="relative min-h-[360px] lg:min-h-[560px]" initial="hidden" whileInView="show" viewport={{ once: true, margin: '-100px' }}>
            <motion.div
              className="absolute inset-0 overflow-hidden bg-navy"
              variants={{ hidden: { clipPath: 'inset(0% 100% 0% 0%)' }, show: { clipPath: 'inset(0% 0% 0% 0%)' } }}
              transition={{ duration: 1.1, ease: [0.77, 0, 0.175, 1] }}
            >
              <motion.div className="absolute inset-0" variants={{ hidden: { scale: 1.25 }, show: { scale: 1 } }} transition={{ duration: 1.6, ease }}>
                <Image src="/images/campus.webp" alt="Students at Gyan Niketan" fill sizes="(min-width:1024px) 48vw, 100vw" className="object-cover opacity-90" />
              </motion.div>
              <Shape name="quarters" className="absolute -bottom-10 -right-10 h-40 w-40 text-yellow" />
            </motion.div>
          </motion.div>
          <div className="px-6 py-16 sm:px-12 md:py-24 lg:px-[12%]">
            <p className="eyebrow mb-6 !text-ink">Learning at Gyan Niketan</p>
            <h2 id="values-heading" className="text-[2.7rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-6xl lg:text-[4.2rem]">
              An Education Rooted in Values
            </h2>
            <p className="mt-10 max-w-xl text-[16px] leading-[1.85] text-ink lg:ml-14">
              Gyan Niketan — the &lsquo;Abode of Knowledge&rsquo; — was founded in 1986 by Padma Shree Acharya Kishore Kunal and
              Mrs. Anita Kunal under the M.V.V. Nyas. Modern infrastructure, smart classrooms and dedicated teachers prepare our
              students for global challenges while keeping them grounded in their heritage.
            </p>
            <a href="#pillars" className="group mt-10 inline-flex items-center gap-4 text-[15px] font-semibold uppercase tracking-[0.18em] text-ink lg:ml-14">
              Our four pillars
              <ArrowDown size={26} strokeWidth={1.5} className="transition-transform group-hover:translate-y-1" />
            </a>
          </div>
        </div>
      </div>

      {/* Four pillars */}
      <div id="pillars" className="scroll-mt-0 pt-4 lg:pt-0">
        <h3 className="sr-only lg:hidden">Four Pillars of Learning</h3>
        <PinnedPillars />
        <StackedPillars />
      </div>
    </section>
  );
}
