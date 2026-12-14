import type { Metadata } from 'next';
import Image from 'next/image';
import { Quote, Users } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import EnquiryForm from '@/components/site/EnquiryForm';
import Reveal from '@/components/Reveal';
import Shape from '@/components/Shape';
import { alumni } from '@/lib/content';
import { seo } from '@/lib/seo';

export const metadata: Metadata = seo({
  title: 'Alumni (GYANOBA) — Gyan Niketan School, Patna',
  description: alumni.intro,
  path: '/alumni',
});

const bgs = ['bg-blue text-white', 'bg-pink text-navy', 'bg-green text-navy', 'bg-yellow text-navy', 'bg-purple text-white'];

export default function AlumniPage() {
  return (
    <>
      <PageHero
        title="Gyan Niketan Alumni"
        titleKey="nav.alumni"
        eyebrow="GYANOBA"
        intro={alumni.intro}
        bg="bg-purple"
        shapes={[
          ['bowtie', 'text-yellow'],
          ['leaf', 'text-green'],
        ]}
      />
      <section className="mx-auto grid max-w-[1400px] gap-12 px-6 py-14 sm:py-20 sm:px-12 md:py-28 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <p className="eyebrow mb-5">A legacy of excellence</p>
          <h2 className="text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] text-navy sm:text-5xl">Once a Niketan, always a Niketan</h2>
          <p className="mt-6 text-[17px] leading-[1.85] text-ink">
            GYANOBA members stay actively connected with their alma mater — mentoring students, leading career counselling sessions and
            contributing to the school&apos;s development.
          </p>
        </div>
        <div className="relative overflow-hidden bg-yellow p-10 text-navy md:p-14">
          <Shape name="quarters" className="absolute -right-8 -top-8 h-36 w-36 text-pink" />
          <Users size={40} />
          <p className="mt-6 text-[4.5rem] font-light leading-none tracking-[-0.05em]">{alumni.count}</p>
          <p className="mt-3 text-[1.2rem]">alumni around the world</p>
        </div>
      </section>

      {alumni.stories.length > 0 && (
        <section aria-labelledby="stories" className="mx-auto max-w-[1400px] px-6 pb-16 sm:pb-24 sm:px-12">
          <h2 id="stories" className="mb-12 text-[2.4rem] font-semibold tracking-[-0.03em] text-navy sm:text-5xl">Alumni stories</h2>
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {alumni.stories.map((s, i) => (
              <li key={s.name + i}>
                <Reveal delay={(i % 3) * 0.08} y={40} className="h-full">
                  <figure className={`flex h-full flex-col p-8 ${bgs[i % bgs.length]}`}>
                    <Quote size={36} className="opacity-60" />
                    <blockquote className="mt-5 flex-1 text-[1.15rem] leading-[1.7]">“{s.quote}”</blockquote>
                    <figcaption className="mt-8 flex items-center gap-4">
                      {s.photo ? (
                        <Image src={s.photo} alt="" width={56} height={56} className="h-14 w-14 rounded-full object-cover" />
                      ) : (
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/25 text-lg font-semibold">{s.name[0]}</span>
                      )}
                      <span>
                        <span className="block font-semibold">{s.name}</span>
                        <span className="block text-[13px] opacity-80">
                          {s.role}
                          {s.batch && ` · Batch of ${s.batch}`}
                        </span>
                      </span>
                    </figcaption>
                  </figure>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="frame">
        <div className="bg-mist px-6 py-14 sm:py-20 sm:px-12 md:py-28 lg:px-[8%]">
          <div className="mx-auto max-w-[900px]">
            <p className="eyebrow mb-5">Join the network</p>
            <h2 className="mb-4 text-[2.4rem] font-semibold tracking-[-0.03em] text-navy sm:text-5xl">Share your story</h2>
            <p className="mb-10 text-[16px] text-ink">Are you a Gyan Niketan alumnus? Tell us where life has taken you — we would love to feature you.</p>
            <EnquiryForm />
          </div>
        </div>
      </section>
      <div className="h-24" />
    </>
  );
}
