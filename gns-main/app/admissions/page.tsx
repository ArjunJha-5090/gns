import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarClock, CheckCircle2, ExternalLink, MessageCircle, Phone } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import AgeCalculator from '@/components/site/AgeCalculator';
import EnquiryForm from '@/components/site/EnquiryForm';
import FaqList from '@/components/site/FaqList';
import JsonLd from '@/components/site/JsonLd';
import Reveal from '@/components/Reveal';
import Shape, { type ShapeName } from '@/components/Shape';
import { admissions, faqs, fees, formatDate, settings } from '@/lib/content';
import { school } from '@/lib/site-data';
import { seo } from '@/lib/seo';

export const metadata: Metadata = seo({
  title: `Admissions ${settings.admissions.session} — Gyan Niketan School, Patna`,
  description: `Admissions ${settings.admissions.session} at Gyan Niketan School, Patna — ${admissions.classesOpen}. Process, documents, age eligibility, fees and enquiry form.`,
  path: '/admissions',
});

const stepStyle: { bg: string; fg: string; shape: ShapeName; sc: string }[] = [
  { bg: 'bg-blue', fg: 'text-white', shape: 'chevrons', sc: 'text-yellow' },
  { bg: 'bg-pink', fg: 'text-navy', shape: 'circle', sc: 'text-purple' },
  { bg: 'bg-green', fg: 'text-navy', shape: 'steps', sc: 'text-yellow' },
  { bg: 'bg-yellow', fg: 'text-navy', shape: 'bowtie', sc: 'text-coral' },
  { bg: 'bg-purple', fg: 'text-white', shape: 'ring', sc: 'text-pink' },
];

const classList = ['Nursery', 'LKG', 'UKG', ...['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'].map((c) => `Class ${c}`)];

export default function AdmissionsPage() {
  const s = settings.admissions;
  const admissionFaqs = faqs.filter((f) => f.category === 'Admissions' || f.category === 'Fees');
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: admissionFaqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
        }}
      />
      <PageHero
        title={`Admissions ${s.session}`}
        eyebrow={s.open ? 'Now open' : 'Admissions'}
        intro={admissions.intro}
        bg="bg-pink"
        fg="text-navy"
        shapes={[
          ['quarters', 'text-blue'],
          ['chevrons', 'text-yellow'],
        ]}
      />

      {/* Key facts strip */}
      <section className="mx-auto grid max-w-[1400px] gap-px bg-navy/10 px-0 sm:grid-cols-3 sm:px-12">
        {[
          { label: 'Classes open', value: admissions.classesOpen, icon: CheckCircle2 },
          { label: 'Last date', value: s.deadline ? formatDate(s.deadline) : 'To be announced', icon: CalendarClock },
          { label: 'Admissions office', value: school.phone, icon: Phone, href: school.phoneHref },
        ].map((f) => (
          <div key={f.label} className="flex items-center gap-5 bg-white px-6 py-8">
            <f.icon className="shrink-0 text-blue" size={28} />
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-ink">{f.label}</p>
              {f.href ? (
                <a href={f.href} className="text-[1.25rem] font-semibold text-navy hover:text-blue">{f.value}</a>
              ) : (
                <p className="text-[1.25rem] font-semibold text-navy">{f.value}</p>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* Process timeline */}
      <section aria-labelledby="process" className="mx-auto max-w-[1400px] px-6 py-16 sm:py-24 sm:px-12 md:py-32">
        <p className="eyebrow mb-5">How to apply</p>
        <h2 id="process" className="mb-14 text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.03em] text-navy sm:text-6xl">
          {admissions.steps.length} simple steps
        </h2>
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {admissions.steps.map((step, i) => {
            const st = stepStyle[i % stepStyle.length];
            return (
              <li key={step.title}>
                <Reveal delay={i * 0.08} y={50} className="h-full">
                  <div className={`group relative flex h-full min-h-[280px] flex-col justify-between overflow-hidden p-7 ${st.bg} ${st.fg}`}>
                    <Shape name={st.shape} className={`absolute -right-4 -top-4 h-24 w-24 transition-transform duration-700 group-hover:rotate-45 ${st.sc}`} />
                    <span className="text-[4rem] font-light leading-none tracking-[-0.05em]">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3 className="text-[1.35rem] font-semibold leading-snug">{step.title}</h3>
                      <p className="mt-2 text-[14px] leading-relaxed opacity-95">{step.desc}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
        {s.applyUrl && (
          <div className="mt-12 flex flex-wrap gap-4">
            <a href={s.applyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <ExternalLink size={15} /> Apply online
            </a>
            <a href="#enquiry" className="btn-outline">Send an enquiry</a>
          </div>
        )}
      </section>

      {/* Documents + age calculator */}
      <section className="frame">
        <div className="grid bg-mist lg:grid-cols-2">
          <div className="px-6 py-14 sm:py-20 sm:px-12 md:py-28 lg:pl-[8%]">
            <p className="eyebrow mb-5">Checklist</p>
            <h2 className="text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] text-navy sm:text-5xl">Documents required</h2>
            <ul className="mt-10 space-y-4">
              {admissions.documents.map((d, i) => (
                <Reveal as="li" key={d} delay={i * 0.05} x={-20} y={0} className="flex items-center gap-4 border-b border-navy/10 pb-4 text-[17px] text-navy">
                  <CheckCircle2 className="shrink-0 text-green" size={22} /> {d}
                </Reveal>
              ))}
            </ul>
          </div>
          <AgeCalculator rules={admissions.ageRules} cutoff={admissions.ageCutoff} note={admissions.ageNote} />
        </div>
      </section>

      {/* Fees summary */}
      <section aria-labelledby="fees" className="mx-auto max-w-[1400px] px-6 py-16 sm:py-24 sm:px-12 md:py-32">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-5">Fee structure {fees.session}</p>
            <h2 id="fees" className="text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] text-navy sm:text-5xl">Annual fees</h2>
          </div>
          <Link href="/fees" className="btn-outline">Fees &amp; transport</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {fees.rows.map((r, i) => (
            <Reveal key={r.level} delay={i * 0.08}>
              <div className="border-t-4 border-blue bg-white p-7 shadow-[0_30px_60px_-40px_rgba(0,39,99,0.5)]">
                <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-blue">{r.classes}</p>
                <p className="mt-2 text-[1.1rem] font-semibold text-navy">{r.level}</p>
                <p className="mt-6 text-[2.6rem] font-light tracking-[-0.04em] text-navy">₹{r.annual.toLocaleString('en-IN')}</p>
                <p className="text-[13px] text-ink">per year</p>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-[14px] text-ink">{fees.note}</p>
      </section>

      {/* Enquiry + FAQ */}
      <section id="enquiry" className="frame scroll-mt-28">
        <div className="grid gap-16 bg-white px-6 pb-16 sm:pb-28 sm:px-12 lg:grid-cols-[1.1fr_1fr] lg:px-[8%]">
          <div>
            <p className="eyebrow mb-5">Talk to us</p>
            <h2 className="mb-10 text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] text-navy sm:text-5xl">Admission enquiry</h2>
            <EnquiryForm variant="admission" classes={classList} />
            <div className="mt-10 flex flex-wrap gap-3">
              <a href={school.phoneHref} className="btn-outline"><Phone size={15} /> {school.phone}</a>
              {settings.whatsapp && (
                <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-outline">
                  <MessageCircle size={15} /> WhatsApp
                </a>
              )}
            </div>
          </div>
          <div>
            <p className="eyebrow mb-5">Good to know</p>
            <h2 className="mb-10 text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] text-navy sm:text-5xl">FAQs</h2>
            <FaqList items={admissionFaqs.length ? admissionFaqs : faqs} filter={false} />
            <Link href="/faq" className="mt-8 inline-block text-[13px] font-semibold uppercase tracking-[0.18em] text-blue hover:underline">All questions →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
