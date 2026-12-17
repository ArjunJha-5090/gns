import Link from 'next/link';
import { ArrowUpRight, Phone } from 'lucide-react';

import HeroSlider from '@/components/HeroSlider';
import Reveal from '@/components/Reveal';
import Shape, { type ShapeName } from '@/components/Shape';
import FocusCarousel from '@/components/home/FocusCarousel';
import StoriesTabs from '@/components/home/StoriesTabs';
import FactsCarousel from '@/components/home/FactsCarousel';
import DiscoverTabs from '@/components/home/DiscoverTabs';
import JourneyScroller from '@/components/home/JourneyScroller';
import Marquee from '@/components/fx/Marquee';
import ScrollShape from '@/components/fx/ScrollShape';
import Magnetic from '@/components/fx/Magnetic';
import TiltCard from '@/components/fx/TiltCard';
import SplitOnView from '@/components/fx/SplitOnView';
import { events, school } from '@/lib/site-data';
import { home, dateParts, notices, reviews, settings } from '@/lib/content';
import { allStories, toCard } from '@/lib/stories';
import IntroWords from '@/components/home/IntroWords';
import Anniversary from '@/components/home/Anniversary';
import Reviews from '@/components/home/Reviews';
import StoryCards from '@/components/site/StoryCards';
import { NotifyButton } from '@/components/site/NoticeWatcher';
import { L } from '@/components/i18n/LangProvider';
import NoticeBoard from '@/components/site/NoticeBoard';
import { T } from '@/components/i18n/LangProvider';
import type { Metadata } from 'next';
import { seo } from '@/lib/seo';
import { applyLink } from '@/lib/apply';

export const metadata: Metadata = {
  ...seo({
    title: `Gyan Niketan School Patna | CBSE School | Admissions ${settings.admissions.session}`,
    description: `CBSE-affiliated school in Patna for Nursery to Class XII since 1986, with hostel, smart classrooms, STEM lab and 2,600+ library books.${settings.admissions.open ? ` Admissions ${settings.admissions.session} open.` : ''}`,
    path: '/',
  }),
  title: { absolute: `Gyan Niketan School Patna | CBSE School | Admissions ${settings.admissions.session}` },
};

const typeStyle: Record<string, { bg: string; fg: string; shape: ShapeName }> = {
  Event: { bg: 'bg-purple', fg: 'text-white', shape: 'quarters' },
  Academic: { bg: 'bg-green', fg: 'text-navy', shape: 'book' },
  Sports: { bg: 'bg-coral', fg: 'text-navy-deep', shape: 'bars' },
  Notice: { bg: 'bg-yellow', fg: 'text-navy', shape: 'chevrons' },
};

const topStyle = [
  { shape: 'chevrons' as const, color: 'text-yellow' },
  { shape: 'quarters' as const, color: 'text-pink' },
  { shape: 'ring' as const, color: 'text-green' },
  { shape: 'clover' as const, color: 'text-coral' },
];
const bottomStyle = [
  { shape: 'triangle' as const, color: 'text-coral' },
  { shape: 'bowtie' as const, color: 'text-blue' },
  { shape: 'circle' as const, color: 'text-pink' },
  { shape: 'pyramid' as const, color: 'text-yellow' },
  { shape: 'leaf' as const, color: 'text-green' },
];

export default function Home() {
  // Built at deploy time; every admin save triggers a rebuild, so this stays current.
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((e) => e.date >= today).slice(0, 4);
  const newsItems = upcoming.length ? upcoming : events.slice(-4);
  const show = (k: keyof typeof home.show) => home.show?.[k] !== false;
  const marqueeA = home.marquee.top.map((text, k) => ({ text, ...topStyle[k % topStyle.length] }));
  const marqueeB = home.marquee.bottom.map((text, k) => ({ text, ...bottomStyle[k % bottomStyle.length] }));
  const stories = allStories().slice(0, 3);
  return (
    <div className="bg-white">
      <HeroSlider slides={home.slides} session={settings.admissions.open ? settings.admissions.session : undefined} />

      {/* Giant velocity marquee */}
      <section aria-label="Our motto" className="pt-16 md:pt-24">
        <Marquee
          items={marqueeA}
          baseVelocity={-3}
          className="text-[15vw] font-semibold leading-[1.05] tracking-[-0.05em] text-navy md:text-[10vw]"
        />
      </section>

      {/* Intro statement — words light up as you scroll */}
      <section aria-label="Who we are" className="relative mx-auto max-w-[1400px] px-6 pb-8 pt-16 sm:px-12 md:pt-24 lg:px-[8%]">
        <ScrollShape name="ring" className="absolute -right-10 top-0 hidden h-40 w-40 text-yellow/70 lg:block" rotate={0} y={160} />
        <IntroWords text={home.intro.text} textHi={home.intro.textHi} />
      </section>

      <FocusCarousel values={home.values} pillars={home.pillars} showPillars={show('pillars')} />

      {show('journey') && home.journey.stages.length > 0 && (
        <>
          <div className="h-24 md:h-32" />
          <JourneyScroller data={home.journey} />
        </>
      )}

      {/* Community stories */}
      {show('stories') && home.stories.length > 0 && (
      <section aria-label="Community stories" className="frame">
        <div className="relative isolate overflow-hidden bg-navy">
          <ScrollShape name="chevrons" className="absolute right-[6%] top-16 -z-10 h-28 w-28 text-green/80" rotate={90} />
          <ScrollShape name="clover" className="absolute bottom-24 left-[42%] -z-10 hidden h-20 w-20 text-coral/80 lg:block" rotate={-180} />
          <div className="mx-auto max-w-[1400px] px-6 pb-40 pt-28 sm:px-12 md:pb-48 lg:px-[8%]">
            <StoriesTabs items={home.stories} />
            <div className="mt-20 text-center">
              <Magnetic>
                <Link href="/desk-messages" className="btn-primary hover:!border-white hover:!bg-white hover:!text-navy">
                  <T k="home.more" />
                </Link>
              </Magnetic>
            </div>
          </div>
          <div aria-hidden className="absolute bottom-0 left-0 text-white">
            <Shape name="quarters" className="h-[120px] w-[120px] -translate-x-[60px] translate-y-[60px] md:h-[180px] md:w-[180px] md:-translate-x-[90px] md:translate-y-[90px]" />
          </div>
        </div>
      </section>
      )}

      {show('anniversary') && (
        <div className="pt-16 sm:pt-24 md:pt-32">
          <Anniversary />
        </div>
      )}

      {show('facts') && <FactsCarousel facts={home.facts} />}

      {/* Outline marquee, reverse direction */}
      <section aria-hidden className="pb-14 sm:pb-20 md:pb-28">
        <Marquee
          items={marqueeB}
          baseVelocity={2.5}
          className="text-outline text-[18vw] font-semibold uppercase leading-none tracking-[-0.04em] md:text-[12vw]"
        />
      </section>

      {/* Discover & Experience */}
      {show('discover') && home.discover.length > 0 && (
      <section aria-labelledby="discover-heading" className="frame">
        <div className="relative overflow-hidden bg-mist px-6 py-16 sm:py-24 sm:px-12 md:py-32 lg:px-[8%]">
          <ScrollShape name="checker" className="absolute right-0 top-0 h-28 w-28 text-coral md:h-48 md:w-48" rotate={90} y={40} scale={[1, 1]} />
          <p className="eyebrow mb-5"><T k="home.discoverEyebrow" /></p>
          <h2 id="discover-heading" className="mb-12 text-[2.7rem] font-semibold leading-[1.05] tracking-[-0.03em] text-navy sm:text-6xl lg:text-[4.6rem]">
            <SplitOnView text="Discover & Experience" hi="खोजें और अनुभव करें" />
          </h2>
          <DiscoverTabs data={home.discover} />
        </div>
      </section>
      )}

      {show('reviews') && <Reviews data={reviews} />}

      {/* GNS Stories */}
      {show('blog') && stories.length > 0 && (
        <section aria-labelledby="blog-heading" className="mx-auto max-w-[1400px] px-6 pt-8 sm:px-12">
          <div className="mb-14 flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="eyebrow mb-5"><T k="blog.eyebrow" /></p>
              <h2 id="blog-heading" className="text-[2.7rem] font-semibold leading-[1.05] tracking-[-0.03em] text-navy sm:text-6xl lg:text-[4.6rem]">
                <SplitOnView text="Latest from Campus" hi="परिसर से ताज़ा" />
              </h2>
            </div>
            <Magnetic>
              <Link href="/stories" className="btn-outline"><T k="blog.all" /></Link>
            </Magnetic>
          </div>
          <StoryCards stories={stories.map(toCard)} />
        </section>
      )}

      {/* Notice board */}
      {show('notices') && notices.length > 0 && (
        <section aria-labelledby="notices-heading" className="mx-auto max-w-[1400px] px-6 pt-16 sm:pt-24 sm:px-12 md:pt-32">
          <div className="grid gap-12 lg:grid-cols-[32%_1fr]">
            <div>
              <p className="eyebrow mb-5"><T k="home.noticesEyebrow" /></p>
              <h2 id="notices-heading" className="text-[2.7rem] font-semibold leading-[1.05] tracking-[-0.03em] text-navy sm:text-6xl">
                <T k="home.noticesTitle" />
              </h2>
              <Link href="/notices" className="btn-outline mt-10"><T k="home.allNotices" /></Link>
              <NotifyButton className="mt-6 hidden lg:block" />
            </div>
            <NoticeBoard items={notices} limit={3} builtOn={today} />
          </div>
        </section>
      )}

      {/* News & events */}
      {show('news') && (
      <section aria-labelledby="news-heading" className="mx-auto max-w-[1400px] px-6 py-16 sm:py-24 sm:px-12 md:py-32">
        <div className="mb-14 flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-5"><T k="home.newsEyebrow" /></p>
            <h2 id="news-heading" className="text-[2.7rem] font-semibold leading-[1.05] tracking-[-0.03em] text-navy sm:text-6xl lg:text-[4.6rem]">
              <SplitOnView text="News & Events" hi="समाचार और कार्यक्रम" />
            </h2>
          </div>
          <Magnetic>
            <Link href="/news-events" className="btn-outline"><T k="home.allNews" /></Link>
          </Magnetic>
        </div>

        <ul className="m-swipe grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {newsItems.map((e, k) => {
            const d = dateParts(e.date);
            const st = typeStyle[e.type] ?? typeStyle.Event;
            return (
              <li key={e.title}>
                <Reveal delay={k * 0.1} y={60} className="h-full">
                  <TiltCard className="group h-full">
                    <Link
                      href="/news-events"
                      className="flex h-full flex-col border border-navy/10 bg-white transition-shadow duration-300 hover:shadow-[0_50px_70px_-35px_rgba(0,39,99,0.55)]"
                    >
                      <div className={`relative flex h-48 items-end justify-between overflow-hidden p-6 ${st.bg} ${st.fg}`}>
                        <Shape
                          name={st.shape}
                          className="absolute -right-6 -top-6 h-36 w-36 opacity-30 transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-x-6 group-hover:translate-y-6 group-hover:rotate-[30deg] group-hover:opacity-60"
                        />
                        <p className="leading-none [transform:translateZ(40px)]">
                          <span className="block text-[4.4rem] font-light tracking-[-0.05em]">{d.day}</span>
                          <span className="mt-2 block text-[12px] font-semibold uppercase tracking-[0.2em]">
                            {d.month} {d.year}
                          </span>
                        </p>
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <p className="text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-blue">{e.type}</p>
                        <h3 className="mt-3 text-[1.3rem] font-semibold leading-snug text-navy">{e.title}</h3>
                        <p className="mt-3 flex-1 text-[14px] leading-relaxed text-ink">{e.desc}</p>
                        <span className="mt-6 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-navy">
                          <T k="home.readMore" /> <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </Link>
                  </TiltCard>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </section>

      )}

      {/* Admissions band */}
      {show('cta') && (
      <section aria-labelledby="cta-heading" className="frame">
        <div className="relative isolate overflow-hidden bg-yellow px-6 py-16 sm:py-28 sm:px-12 md:py-36 lg:px-[8%]">
          <ScrollShape name="quarters" className="absolute -right-24 -top-24 -z-10 h-72 w-72 text-pink md:h-[460px] md:w-[460px]" rotate={180} y={60} />
          <ScrollShape name="chevrons" className="absolute bottom-16 right-[32%] -z-10 hidden h-24 w-24 text-blue lg:block" rotate={0} y={140} />
          <ScrollShape name="ring" className="absolute -bottom-24 left-[46%] -z-10 h-52 w-52 text-coral/80" rotate={-240} y={80} />
          <ScrollShape name="triangle" className="absolute right-[14%] top-[58%] -z-10 hidden h-16 w-16 text-green md:block" rotate={360} y={200} />
          <div className="max-w-3xl">
            <p className="eyebrow mb-6">Admissions {settings.admissions.session}</p>
            <h2 id="cta-heading" className="text-[2.9rem] font-semibold leading-[1.02] tracking-[-0.035em] text-navy sm:text-6xl lg:text-[5rem]">
              <SplitOnView text={home.cta.heading} hi={home.cta.headingHi} />
            </h2>
            <Reveal delay={0.2}>
              <p className="mt-8 max-w-xl text-[17px] leading-[1.8] text-navy/80">
                <L en={home.cta.text} hi={home.cta.textHi} />
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Magnetic>
                  <a {...applyLink} className="btn-primary !border-navy !bg-navy !text-white hover:!border-blue hover:!bg-blue">
                    <T k="common.apply" />
                  </a>
                </Magnetic>
                <Magnetic>
                  <Link href="/visit" className="btn-outline !border-navy">
                    <T k="visit.cta" />
                  </Link>
                </Magnetic>
                <Magnetic>
                  <a href={school.phoneHref} className="btn-outline !border-navy">
                    <Phone size={15} /> {school.phone}
                  </a>
                </Magnetic>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
