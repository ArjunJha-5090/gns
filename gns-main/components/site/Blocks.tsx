import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Download, FileText, UserRound } from 'lucide-react';
import Reveal from '@/components/Reveal';
import Shape, { type ShapeName } from '@/components/Shape';
import Markdown from '@/components/site/Markdown';
import EnquiryForm from '@/components/site/EnquiryForm';
import type { Block, Button } from '@/lib/pages';

const tone: Record<string, string> = { white: 'bg-white', mist: 'bg-mist', navy: 'bg-navy text-white' };
const fill: Record<string, { bg: string; fg: string; accent: string; btn: string }> = {
  blue: { bg: 'bg-blue', fg: 'text-white', accent: 'text-yellow', btn: 'light' },
  navy: { bg: 'bg-navy', fg: 'text-white', accent: 'text-yellow', btn: 'light' },
  purple: { bg: 'bg-purple', fg: 'text-white', accent: 'text-pink', btn: 'light' },
  green: { bg: 'bg-green', fg: 'text-navy', accent: 'text-yellow', btn: 'dark' },
  coral: { bg: 'bg-coral', fg: 'text-navy-deep', accent: 'text-yellow', btn: 'dark' },
  pink: { bg: 'bg-pink', fg: 'text-navy', accent: 'text-purple', btn: 'dark' },
  yellow: { bg: 'bg-yellow', fg: 'text-navy', accent: 'text-pink', btn: 'dark' },
};
const cycle: { bg: string; fg: string; shape: ShapeName; sc: string }[] = [
  { bg: 'bg-blue', fg: 'text-white', shape: 'quarters', sc: 'text-yellow' },
  { bg: 'bg-pink', fg: 'text-navy', shape: 'circle', sc: 'text-purple' },
  { bg: 'bg-green', fg: 'text-navy', shape: 'steps', sc: 'text-yellow' },
  { bg: 'bg-yellow', fg: 'text-navy', shape: 'bowtie', sc: 'text-coral' },
  { bg: 'bg-purple', fg: 'text-white', shape: 'chevrons', sc: 'text-pink' },
  { bg: 'bg-coral', fg: 'text-navy-deep', shape: 'ring', sc: 'text-yellow' },
];

import { applyLink, isApplyButton } from '@/lib/apply';

const isExternal = (h: string) => /^(https?:|mailto:|tel:)/.test(h);

function Btn({ b, i, dark }: { b: Button; i: number; dark?: boolean }) {
  if (!b?.label || !b?.href) return null;
  const cls =
    i === 0
      ? dark === false
        ? 'btn-primary hover:!border-white hover:!bg-white hover:!text-navy'
        : dark
          ? 'btn-primary !border-navy !bg-navy !text-white hover:!border-blue hover:!bg-blue'
          : 'btn-primary'
      : dark === false
        ? 'btn-outline !border-white !text-white hover:!bg-white hover:!text-navy'
        : 'btn-outline !border-navy';
  if (isApplyButton(b.label, b.href)) return <a {...applyLink} className={cls}>{b.label}</a>;
  return isExternal(b.href) ? (
    <a href={b.href} className={cls} {...(b.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{b.label}</a>
  ) : (
    <Link href={b.href} className={cls}>{b.label}</Link>
  );
}

function Head({ eyebrow, heading, intro, light, center }: { eyebrow?: string; heading?: string; intro?: string; light?: boolean; center?: boolean }) {
  if (!eyebrow && !heading && !intro) return null;
  return (
    <div className={`mb-12 max-w-3xl ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <p className={`eyebrow mb-5 ${light ? 'eyebrow--light' : ''}`}>{eyebrow}</p>}
      {heading && <h2 className={`text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl ${light ? 'text-white' : 'text-navy'}`}>{heading}</h2>}
      {intro && <p className={`mt-6 text-[17px] leading-[1.8] ${light ? 'text-white/80' : 'text-ink'}`}>{intro}</p>}
    </div>
  );
}

const wrap = 'mx-auto max-w-[1400px] px-6 py-14 sm:py-20 sm:px-12 md:py-28 lg:px-[8%]';

function Section({ t = 'white', children }: { t?: string; children: React.ReactNode }) {
  if (t === 'white' || !tone[t]) return <section className={wrap}>{children}</section>;
  return (
    <section className="frame">
      <div className={`${tone[t]} ${wrap.replace('mx-auto max-w-[1400px] ', '')}`}>
        <div className="mx-auto max-w-[1400px]">{children}</div>
      </div>
    </section>
  );
}

function render(b: Block, i: number) {
  switch (b.type) {
    case 'text': {
      const light = b.tone === 'navy';
      const content = (
        <div>
          {b.eyebrow && <p className={`eyebrow mb-5 ${light ? 'eyebrow--light' : ''}`}>{b.eyebrow}</p>}
          {b.heading && <h2 className={`mb-8 text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl ${light ? 'text-white' : 'text-navy'}`}>{b.heading}</h2>}
          <Markdown text={b.body} className={`text-[17px] leading-[1.85] ${light ? 'text-white/85' : 'text-ink'}`} />
          {b.buttons?.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-4">
              {b.buttons.map((x, k) => (
                <Btn key={k} b={x} i={k} dark={light ? false : undefined} />
              ))}
            </div>
          )}
        </div>
      );
      return (
        <Section key={i} t={b.tone}>
          {b.image ? (
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
              <Reveal x={b.imageSide === 'left' ? -40 : 40} y={0} className={`relative aspect-[4/3] overflow-hidden ${b.imageSide === 'left' ? '' : 'lg:order-2'}`}>
                <Image src={b.image} alt="" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
                <Shape name="quarters" className={`absolute -bottom-6 ${b.imageSide === 'left' ? '-right-6' : '-left-6'} h-24 w-24 text-yellow`} />
              </Reveal>
              {content}
            </div>
          ) : (
            <div className="max-w-3xl">{content}</div>
          )}
        </Section>
      );
    }
    case 'cards': {
      const cols = { '2': 'md:grid-cols-2', '3': 'md:grid-cols-2 lg:grid-cols-3', '4': 'sm:grid-cols-2 lg:grid-cols-4' }[b.columns] ?? 'md:grid-cols-2 lg:grid-cols-3';
      return (
        <Section key={i} t={b.tone}>
          <Head eyebrow={b.eyebrow} heading={b.heading} intro={b.intro} light={b.tone === 'navy'} />
          <ul className={`grid gap-5 ${cols}`}>
            {b.items.map((it, k) => {
              const c = cycle[k % cycle.length];
              const inner =
                b.style === 'photo' ? (
                  <div className="group flex h-full flex-col bg-white shadow-[0_30px_60px_-45px_rgba(0,39,99,0.7)]">
                    <div className="relative aspect-[16/10] overflow-hidden">
                      {it.image && <Image src={it.image} alt="" fill sizes="(min-width:1024px) 30vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                      <span className={`absolute bottom-0 left-0 h-2 w-full origin-left scale-x-[0.3] transition-transform duration-500 group-hover:scale-x-100 ${c.bg}`} />
                    </div>
                    <div className="flex flex-1 flex-col p-7">
                      {it.subtitle && <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-blue">{it.subtitle}</p>}
                      <h3 className="mt-1 text-[1.35rem] font-semibold text-navy">{it.title}</h3>
                      {it.text && <p className="mt-3 flex-1 text-[15px] leading-relaxed text-ink">{it.text}</p>}
                      {it.link && <span className="mt-5 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-navy">Learn more <ArrowUpRight size={15} /></span>}
                    </div>
                  </div>
                ) : b.style === 'plain' ? (
                  <div className="group h-full border-t-4 border-navy/10 bg-white p-7 transition-colors hover:border-blue">
                    <Shape name={c.shape} className={`mb-6 h-10 w-10 ${c.sc.replace('text-yellow', 'text-blue')}`} />
                    <h3 className="text-[1.3rem] font-semibold text-navy">{it.title}</h3>
                    {it.subtitle && <p className="mt-1 text-[13px] font-semibold text-blue">{it.subtitle}</p>}
                    {it.text && <p className="mt-3 text-[15px] leading-relaxed text-ink">{it.text}</p>}
                    {it.link && <span className="mt-5 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-navy">Learn more <ArrowUpRight size={15} /></span>}
                  </div>
                ) : (
                  <div className={`group relative flex h-full min-h-[240px] flex-col justify-end overflow-hidden p-7 ${c.bg} ${c.fg}`}>
                    <Shape name={c.shape} className={`absolute -right-3 -top-3 h-24 w-24 transition-transform duration-700 group-hover:rotate-45 ${c.sc}`} />
                    {it.subtitle && <p className="text-[12px] font-semibold uppercase tracking-[0.2em] opacity-80">{it.subtitle}</p>}
                    <h3 className="mt-1 text-[1.45rem] font-semibold leading-snug">{it.title}</h3>
                    {it.text && <p className="mt-3 text-[15px] leading-relaxed opacity-90">{it.text}</p>}
                  </div>
                );
              return (
                <li key={k}>
                  <Reveal delay={(k % 4) * 0.07} y={40} className="h-full">
                    {it.link ? (
                      isExternal(it.link) ? (
                        <a href={it.link} target="_blank" rel="noopener noreferrer" className="block h-full">{inner}</a>
                      ) : (
                        <Link href={it.link} className="block h-full">{inner}</Link>
                      )
                    ) : (
                      inner
                    )}
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </Section>
      );
    }
    case 'stats':
      return (
        <section key={i} className="mx-auto max-w-[1400px] px-6 pb-14 sm:pb-20 sm:px-12 md:pb-28 lg:px-[8%]">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {b.items.map((s, k) => {
              const c = cycle[k % cycle.length];
              return (
                <li key={k}>
                  <Reveal delay={k * 0.07}>
                    <div className={`relative overflow-hidden p-8 ${c.bg} ${c.fg}`}>
                      <Shape name={c.shape} className={`absolute -right-3 -top-3 h-16 w-16 ${c.sc}`} />
                      <p className="text-[3.2rem] font-light leading-none tracking-[-0.05em]">{s.value}</p>
                      <p className="mt-4 text-[1.05rem]">{s.label}</p>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </section>
      );
    case 'checklist':
      return (
        <Section key={i} t={b.tone}>
          <Head eyebrow={b.eyebrow} heading={b.heading} intro={b.intro} light={b.tone === 'navy'} />
          <ul className="grid gap-x-12 gap-y-1 md:grid-cols-2">
            {b.items.filter(Boolean).map((it, k) => (
              <Reveal key={k} delay={k * 0.05} x={-20} y={0}>
                <li className={`flex items-start gap-4 border-b py-5 text-[17px] ${b.tone === 'navy' ? 'border-white/15 text-white' : 'border-navy/10 text-navy'}`}>
                  <CheckCircle2 className="mt-0.5 shrink-0 text-green" size={22} /> {it}
                </li>
              </Reveal>
            ))}
          </ul>
        </Section>
      );
    case 'quote': {
      const f = fill[b.color] ?? fill.navy;
      return (
        <section key={i} className="frame">
          <div className={`relative isolate overflow-hidden px-6 py-14 sm:py-20 sm:px-12 md:py-28 lg:px-[8%] ${f.bg} ${f.fg}`}>
            <Shape name="quarters" className={`absolute -right-16 -top-16 -z-10 h-56 w-56 ${f.accent}`} />
            <div className={`mx-auto grid max-w-[1400px] items-center gap-12 ${b.image ? 'lg:grid-cols-[1fr_2fr]' : ''}`}>
              {b.image && (
                <Reveal className="relative mx-auto aspect-[3/4] w-full max-w-[320px] overflow-hidden">
                  <Image src={b.image} alt={b.name} fill sizes="320px" className="object-cover" />
                </Reveal>
              )}
              <div className="max-w-4xl">
                {b.eyebrow && <p className={`eyebrow mb-5 ${f.fg === 'text-white' ? 'eyebrow--light' : ''}`}>{b.eyebrow}</p>}
                {b.heading && <h2 className="text-[2.2rem] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl">{b.heading}</h2>}
                <blockquote className="mt-8 border-l-4 border-current pl-6 text-[1.25rem] leading-[1.7] md:text-[1.45rem]">
                  <Markdown text={`“${b.quote.trim()}”`} />
                </blockquote>
                {(b.name || b.role) && (
                  <p className="mt-8">
                    {b.name && <span className="block text-[1.1rem] font-semibold">{b.name}</span>}
                    {b.role && <span className="block text-[14px] opacity-75">{b.role}</span>}
                  </p>
                )}
                {b.text && <Markdown text={b.text} className="mt-6 max-w-3xl text-[16px] leading-[1.8] opacity-85" />}
              </div>
            </div>
          </div>
        </section>
      );
    }
    case 'people': {
      const people = b.items.filter((p) => p.name?.trim());
      if (!people.length) return null;
      return (
        <Section key={i}>
          <Head eyebrow={b.eyebrow} heading={b.heading} intro={b.intro} />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {people.map((p, k) => {
              const c = cycle[k % cycle.length];
              return (
                <li key={k}>
                  <Reveal delay={(k % 3) * 0.08} y={40} className="h-full">
                    <div className="h-full border border-navy/10 bg-white p-8">
                      <div className={`relative mb-6 h-24 w-24 overflow-hidden rounded-full ${c.bg} ${c.fg}`}>
                        {p.photo ? <Image src={p.photo} alt={p.name} fill sizes="96px" className="object-cover" /> : <UserRound className="absolute inset-0 m-auto" size={40} />}
                      </div>
                      <h3 className="text-[1.3rem] font-semibold text-navy">{p.name}</h3>
                      {p.role && <p className="mt-1 text-[13px] font-semibold uppercase tracking-[0.16em] text-blue">{p.role}</p>}
                      {p.text && <p className="mt-4 text-[15px] leading-relaxed text-ink">{p.text}</p>}
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </Section>
      );
    }
    case 'rows':
      return (
        <Section key={i}>
          <Head eyebrow={b.eyebrow} heading={b.heading} intro={b.intro} />
          <div className="space-y-16 md:space-y-24">
            {b.items.map((r, k) => {
              const c = cycle[k % cycle.length];
              return (
                <div key={k} id={r.id || undefined} className="grid scroll-mt-32 items-center gap-8 md:grid-cols-2 md:gap-16">
                  <Reveal x={k % 2 ? 40 : -40} y={0} className={`relative aspect-[16/10] overflow-hidden ${k % 2 ? 'md:order-2' : ''}`}>
                    {r.image && <Image src={r.image} alt="" fill sizes="(min-width:768px) 45vw, 100vw" className="object-cover" />}
                    <span className={`absolute left-0 top-0 px-5 py-3 text-[2rem] font-light leading-none tracking-[-0.04em] ${c.bg} ${c.fg}`}>{String(k + 1).padStart(2, '0')}</span>
                  </Reveal>
                  <div>
                    {r.subtitle && <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-blue">{r.subtitle}</p>}
                    <h3 className="mt-2 text-[2.2rem] font-semibold tracking-[-0.03em] text-navy">{r.title}</h3>
                    {r.text && <Markdown text={r.text} className="mt-4 text-[17px] leading-[1.8] text-ink" />}
                  </div>
                </div>
              );
            })}
          </div>
        </Section>
      );
    case 'table':
      return (
        <Section key={i}>
          <Head heading={b.heading} />
          <dl className="max-w-4xl border-t border-navy/15">
            {b.rows.map((r, k) => (
              <div key={k} className="grid gap-1 border-b border-navy/15 py-5 md:grid-cols-[300px_1fr] md:gap-8">
                <dt className="text-[14px] font-semibold uppercase tracking-[0.12em] text-ink">{r.label}</dt>
                <dd className="text-[17px] text-navy">
                  <Markdown text={r.value} />
                </dd>
              </div>
            ))}
          </dl>
          {b.note && <Markdown text={b.note} className="mt-6 max-w-4xl text-[15px] text-ink" />}
        </Section>
      );
    case 'cta': {
      const f = fill[b.color] ?? fill.yellow;
      return (
        <section key={i} className="frame">
          <div className={`relative isolate overflow-hidden px-6 py-16 sm:py-24 sm:px-12 md:py-28 lg:px-[8%] ${f.bg} ${f.fg}`}>
            <Shape name="quarters" className={`absolute -right-20 -top-20 -z-10 h-64 w-64 ${f.accent}`} />
            <Shape name="ring" className={`absolute -bottom-16 left-[45%] -z-10 h-40 w-40 opacity-70 ${f.accent}`} />
            <div className="mx-auto max-w-[1400px]">
              <h2 className="max-w-3xl text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-6xl">{b.heading}</h2>
              {b.text && <p className="mt-6 max-w-xl text-[17px] leading-[1.8] opacity-85">{b.text}</p>}
              {b.buttons?.length > 0 && (
                <div className="mt-10 flex flex-wrap gap-4">
                  {b.buttons.map((x, k) => (
                    <Btn key={k} b={x} i={k} dark={f.btn === 'dark' ? true : false} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }
    case 'form':
      return (
        <Section key={i} t="mist">
          <div className="mx-auto max-w-[900px]">
            <Head heading={b.heading} intro={b.text} />
            <EnquiryForm variant={b.variant === 'careers' || b.variant === 'admission' ? b.variant : 'contact'} classes={['Nursery', 'LKG', 'UKG', ...['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'].map((c) => `Class ${c}`)]} />
          </div>
        </Section>
      );
    case 'file':
      if (!b.file) return null;
      return (
        <Section key={i}>
          <div className="flex max-w-4xl flex-col gap-6 border border-navy/10 bg-mist p-8 sm:flex-row sm:items-center md:p-10">
            <FileText className="shrink-0 text-blue" size={44} />
            <div className="flex-1">
              {b.heading && <h2 className="text-[1.6rem] font-semibold tracking-tight text-navy">{b.heading}</h2>}
              {b.text && <Markdown text={b.text} className="mt-2 text-[15px] text-ink" />}
            </div>
            <a href={b.file} download className="btn-primary shrink-0">
              <Download size={15} /> {b.label || 'Download'}
            </a>
          </div>
        </Section>
      );
    default:
      return null;
  }
}

export default function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map(render)}
      <div className="h-24" />
    </>
  );
}
