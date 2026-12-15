import type { Metadata } from 'next';
import { Bus, CheckCircle2, CreditCard, MapPin, Phone } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import Reveal from '@/components/Reveal';
import Shape, { type ShapeName } from '@/components/Shape';
import { fees, transport } from '@/lib/content';
import { school } from '@/lib/site-data';
import FeeCalculator from '@/components/site/FeeCalculator';
import { T } from '@/components/i18n/LangProvider';
import { seo } from '@/lib/seo';

export const metadata: Metadata = seo({
  title: `Fees & Transport ${fees.session} — Gyan Niketan School, Patna`,
  description: `Fee structure for ${fees.session} at Gyan Niketan School, Patna, class by class from Nursery to Class XII, plus school bus routes, stops and transport charges.`,
  path: '/fees',
});

const styles: { bg: string; fg: string; shape: ShapeName; sc: string }[] = [
  { bg: 'bg-yellow', fg: 'text-navy', shape: 'circle', sc: 'text-pink' },
  { bg: 'bg-pink', fg: 'text-navy', shape: 'steps', sc: 'text-purple' },
  { bg: 'bg-green', fg: 'text-navy', shape: 'chevronUp', sc: 'text-yellow' },
  { bg: 'bg-purple', fg: 'text-white', shape: 'quarters', sc: 'text-pink' },
];
const routeColor = ['bg-blue', 'bg-coral', 'bg-green', 'bg-purple', 'bg-pink', 'bg-yellow'];

export default function FeesPage() {
  return (
    <>
      <PageHero
        title="Fees & Transport"
        titleKey="fees.title"
        eyebrow={`Session ${fees.session}`}
        intro={fees.note}
        bg="bg-blue"
        shapes={[
          ['ring', 'text-yellow'],
          ['triangle', 'text-pink'],
        ]}
      />
      <section className="mx-auto max-w-[1400px] px-6 py-14 sm:py-20 sm:px-12 md:py-28">
        <h2 className="mb-12 text-[2.4rem] font-semibold tracking-[-0.03em] text-navy sm:text-5xl">Annual fees</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {fees.rows.map((r, i) => {
            const st = styles[i % styles.length];
            return (
              <Reveal key={r.level} delay={i * 0.08} y={50}>
                <div className={`group relative flex min-h-[300px] flex-col justify-end overflow-hidden p-8 ${st.bg} ${st.fg}`}>
                  <Shape name={st.shape} className={`absolute right-0 top-0 h-28 w-28 transition-transform duration-700 group-hover:rotate-12 ${st.sc}`} />
                  <p className="text-[12px] font-semibold uppercase tracking-[0.2em] opacity-95">{r.classes}</p>
                  <p className="mt-1 text-[1.2rem] font-semibold">{r.level}</p>
                  <p className="mt-6 text-[3rem] font-light leading-none tracking-[-0.05em]">₹{r.annual.toLocaleString('en-IN')}</p>
                  <p className="mt-2 text-[13px] opacity-95">per year</p>
                </div>
              </Reveal>
            );
          })}
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <a href={school.feesUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
            <CreditCard size={15} /> Pay fees online
          </a>
          <p className="text-[15px] text-ink">{fees.paymentNote}</p>
        </div>
      </section>

      <section id="calculator" aria-labelledby="calc-heading" className="mx-auto max-w-[1400px] scroll-mt-28 px-6 pb-16 sm:pb-24 sm:px-12 md:pb-32">
        <p className="eyebrow mb-5">Plan ahead</p>
        <h2 id="calc-heading" className="mb-12 text-[2.4rem] font-semibold tracking-[-0.03em] text-navy sm:text-5xl"><T k="calc.title" /></h2>
        <FeeCalculator fees={fees} transport={transport} />
      </section>

      <section aria-labelledby="transport" className="frame">
        <div className="relative isolate overflow-hidden bg-navy px-6 py-16 sm:py-24 text-white sm:px-12 md:py-32 lg:px-[8%]">
          <Shape name="chevrons" className="absolute right-[6%] top-14 -z-10 h-24 w-24 text-yellow" />
          <p className="eyebrow eyebrow--light mb-5">School transport</p>
          <h2 id="transport" className="max-w-3xl text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
            Safe journeys, every day
          </h2>
          <p className="mt-6 max-w-2xl text-[17px] leading-[1.8] text-white/80">{transport.intro}</p>
          <ul className="mt-8 flex flex-wrap gap-3">
            {transport.features.map((f) => (
              <li key={f} className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[14px]">
                <CheckCircle2 size={16} className="text-green" /> {f}
              </li>
            ))}
            {transport.annualFee && (
              <li className="flex items-center gap-2 rounded-full bg-yellow px-4 py-2 text-[14px] font-semibold text-navy">
                <Bus size={16} /> {transport.annualFee}
              </li>
            )}
          </ul>

          {/* stylised route map */}
          <div className="mt-16 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
            <div className="relative aspect-[16/10] overflow-hidden bg-white/5" role="img" aria-label={`Bus routes: ${transport.routes.map((r) => r.name).join(', ')}`}>
              <svg viewBox="0 0 160 100" className="absolute inset-0 h-full w-full" aria-hidden>
                {transport.routes.map((r, i) => {
                  const n = transport.routes.length;
                  const angle = Math.PI * (0.15 + (0.7 * i) / Math.max(1, n - 1));
                  const x = 80 - Math.cos(angle) * 70;
                  const y = 88 - Math.sin(angle) * 72;
                  const colors = ['#0064ec', '#ff6b5a', '#28b27c', '#7b4fd6', '#ff9fd0', '#ffc548'];
                  return (
                    <g key={r.name}>
                      <path d={`M80 88 Q ${(80 + x) / 2 + (i % 2 ? 12 : -12)} ${(88 + y) / 2} ${x} ${y}`} fill="none" stroke={colors[i % colors.length]} strokeWidth="1.6" strokeDasharray="3 2" className="animate-[dash_3s_linear_infinite]" />
                      <circle cx={x} cy={y} r="3" fill={colors[i % colors.length]} />
                    </g>
                  );
                })}
                <circle cx="80" cy="88" r="5" fill="#ffc548" />
              </svg>
              {transport.routes.map((r, i) => {
                const n = transport.routes.length;
                const angle = Math.PI * (0.15 + (0.7 * i) / Math.max(1, n - 1));
                return (
                  <span
                    key={r.name}
                    className="absolute -translate-x-1/2 -translate-y-[160%] whitespace-nowrap rounded-full bg-white px-3 py-1 text-[12px] sm:text-[11px] font-semibold text-navy md:text-[13px]"
                    style={{ left: `${((80 - Math.cos(angle) * 70) / 160) * 100}%`, top: `${((88 - Math.sin(angle) * 72) / 100) * 100}%` }}
                  >
                    {r.name}
                  </span>
                );
              })}
              <span className="absolute bottom-[4%] left-1/2 -translate-x-1/2 whitespace-nowrap text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-yellow md:text-[13px]">
                Gyan Niketan
              </span>
            </div>
            <ul className="space-y-4">
              {transport.routes.map((r, i) => (
                <li key={r.name} className="border-b border-white/15 pb-4">
                  <p className="flex items-center gap-3 text-[1.25rem] font-semibold">
                    <span className={`h-3 w-3 rounded-full ${routeColor[i % routeColor.length]}`} />
                    <MapPin size={18} className="text-white/60" /> {r.name}
                  </p>
                  {r.stops.length > 0 && <p className="mt-2 text-[14px] text-white/70">{r.stops.join(' · ')}</p>}
                  {r.note && <p className="mt-1 text-[13px] text-white/60">{r.note}</p>}
                </li>
              ))}
              <li className="pt-2 text-[15px] text-white/80">
                {transport.contactNote}{' '}
                <a href={school.phoneHref} className="inline-flex items-center gap-1 font-semibold text-yellow hover:underline">
                  <Phone size={14} /> {school.phone}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>
      <div className="h-24" />
    </>
  );
}
