import type { Metadata } from 'next';
import PageHero from '@/components/site/PageHero';
import FaqList from '@/components/site/FaqList';
import JsonLd from '@/components/site/JsonLd';
import EnquiryForm from '@/components/site/EnquiryForm';
import { faqs } from '@/lib/content';
import { seo } from '@/lib/seo';

export const metadata: Metadata = seo({
  title: 'FAQs — Gyan Niketan School, Patna',
  description: 'Answers to common questions about admissions, academics, timings, hostel, transport and fees at Gyan Niketan School.',
  path: '/faq',
});

export default function FaqPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
        }}
      />
      <PageHero
        title="Frequently Asked Questions"
        titleKey="faq.title"
        eyebrow="Help"
        intro="Everything parents usually ask us — and a quick way to ask anything else."
        bg="bg-coral"
        shapes={[
          ['clover', 'text-yellow'],
          ['circle', 'text-navy'],
        ]}
      />
      <section className="mx-auto max-w-[1100px] px-6 py-14 sm:py-20 sm:px-12 md:py-28">
        <FaqList items={faqs} />
      </section>
      <section className="frame">
        <div className="bg-mist px-6 py-14 sm:py-20 sm:px-12 md:py-28 lg:px-[8%]">
          <div className="mx-auto max-w-[900px]">
            <h2 className="mb-10 text-[2.4rem] font-semibold tracking-[-0.03em] text-navy sm:text-5xl">Still have a question?</h2>
            <EnquiryForm />
          </div>
        </div>
      </section>
      <div className="h-24" />
    </>
  );
}
