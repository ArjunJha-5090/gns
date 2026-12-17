import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUp, Home, Smartphone, Map, Mail, MapPin, PenSquare, UserRound } from 'lucide-react';
import Shape from '@/components/Shape';
import NewsletterForm from '@/components/NewsletterForm';
import { school } from '@/lib/site-data';
import { footerPages } from '@/lib/pages';
import { T } from '@/components/i18n/LangProvider';
import type { Key } from '@/lib/i18n';
import BrandIcon from '@/components/BrandIcon';
import { APPLY_URL } from '@/lib/apply';

const useful: { k: Key; href: string }[] = [
  { k: 'nav.admissionsHub', href: '/admissions' },
  { k: 'nav.notices', href: '/notices' },
  { k: 'nav.calendar', href: '/calendar' },
  { k: 'nav.fees', href: '/fees' },
  { k: 'nav.visit', href: '/visit' },
  { k: 'nav.careers', href: '/careers' },
];

const explore: { k: Key; href: string }[] = [
  { k: 'nav.story', href: '/about' },
  { k: 'nav.forty', href: '/40-years' },
  { k: 'nav.stories', href: '/stories' },
  { k: 'nav.tour', href: '/campus-tour' },
  { k: 'nav.results', href: '/results' },
  { k: 'nav.gallery', href: '/gallery' },
  { k: 'nav.alumni', href: '/alumni' },
  { k: 'nav.faq', href: '/faq' },
];

const RING = 'BACK TO TOP · BACK TO TOP · BACK TO TOP · ';

export default function Footer() {
  return (
    <footer className="frame mt-0 pb-[15px]">
      <div className="relative isolate overflow-hidden bg-gradient-to-br from-[#003a85] via-navy to-navy-deep text-white">
        {/* green arcs */}
        <div aria-hidden className="absolute left-0 top-0 -z-10 hidden h-full w-[16%] flex-col md:flex">
          <div className="flex-1 rounded-tr-[100%] bg-green" />
          <div className="mt-3 flex-1 rounded-tr-[100%] bg-green" />
        </div>

        <div className="mx-auto max-w-[1340px] px-6 pb-12 pt-14 sm:px-12 sm:pb-16 sm:pt-20 md:pl-[19%] md:pr-12 lg:pl-[17%]">
          <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
            <Link href="/" className="flex items-center gap-5">
              <Image src="/logo.png" alt="" width={84} height={84} className="h-16 w-16 rounded-full bg-white p-1.5 sm:h-20 sm:w-20" />
              <span className="text-[1.6rem] font-semibold leading-[1.1] sm:text-[1.9rem] md:text-[2.2rem]">
                Gyan Niketan
                <br />
                School, Patna
              </span>
            </Link>

            {/* back to top */}
            <a href="#main" aria-label="Back to top" className="group relative hidden h-32 w-32 shrink-0 lg:block">
              <svg viewBox="0 0 100 100" className="spin-slow h-full w-full" aria-hidden>
                <defs>
                  <path id="ft-ring" d="M50 50 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0" />
                </defs>
                <text fontSize="8.6" fontWeight="600" letterSpacing="2.4" fill="currentColor">
                  <textPath href="#ft-ring">{RING}</textPath>
                </text>
              </svg>
              <ArrowUp size={40} strokeWidth={1.8} className="absolute inset-0 m-auto transition-transform duration-300 group-hover:-translate-y-1.5" />
            </a>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 sm:mt-14 sm:gap-12 lg:grid-cols-[1.5fr_1fr_0.85fr_1fr_1.25fr] lg:gap-10 [&>div:nth-child(1)]:col-span-2 [&>div:nth-child(4)]:col-span-2 [&>div:nth-child(5)]:col-span-2 sm:[&>div]:!col-span-1">
            <div>
              <h2 className="mb-4 text-[13px] font-semibold uppercase tracking-[0.2em] sm:mb-7"><T k="footer.contact" /></h2>
              <ul className="space-y-5 text-[15px] text-white/90">
                <li className="flex gap-4">
                  <Home size={19} className="mt-0.5 shrink-0 text-yellow" strokeWidth={1.6} />
                  <span className="leading-relaxed">{school.address}</span>
                </li>
                <li className="flex gap-4">
                  <Smartphone size={19} className="shrink-0 text-yellow" strokeWidth={1.6} />
                  <a href={school.phoneHref} className="border-b border-white/60 hover:border-yellow hover:text-yellow">{school.phone}</a>
                </li>
                <li className="flex gap-4">
                  <Mail size={19} className="shrink-0 text-yellow" strokeWidth={1.6} />
                  <a href={`mailto:${school.email}`} className="break-words hover:text-yellow">{school.email}</a>
                </li>
                <li className="flex gap-4">
                  <Map size={19} className="shrink-0 text-yellow" strokeWidth={1.6} />
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Gyan+Niketan+School+Patna"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-yellow"
                  >
                    Find us on Google Maps
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="mb-4 text-[13px] font-semibold uppercase tracking-[0.2em] sm:mb-7"><T k="footer.useful" /></h2>
              <ul className="space-y-0 text-[15px] text-white/90 sm:space-y-3.5">
                {useful.map((l) => (
                  <li key={l.k}>
                    <Link href={l.href} className="inline-block py-2 transition-colors hover:text-yellow sm:py-0"><T k={l.k} /></Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="mb-4 text-[13px] font-semibold uppercase tracking-[0.2em] sm:mb-7"><T k="footer.explore" /></h2>
              <ul className="space-y-0 text-[15px] text-white/90 sm:space-y-3.5">
                {explore.map((l) => (
                  <li key={l.k}>
                    <Link href={l.href} className="inline-block py-2 transition-colors hover:text-yellow sm:py-0"><T k={l.k} /></Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="mb-4 text-[13px] font-semibold uppercase tracking-[0.2em] sm:mb-7"><T k="nav.cbseDisclosure" /></h2>
              <p className="mb-5 text-[14px] leading-relaxed text-white/75"><T k="footer.cbseNote" /></p>
              <Link
                href="/mandatory-disclosure"
                className="cbse-flash inline-flex items-center gap-2.5 rounded-full px-5 py-3 text-[13px] font-bold uppercase tracking-[0.12em]"
              >
                <span aria-hidden className="cbse-dot h-2 w-2 rounded-full bg-current" />
                <T k="footer.cbseView" />
                <ArrowRight size={16} strokeWidth={2.2} />
              </Link>
            </div>

            <div>
              <ul className="mb-9 space-y-4">
                {[
                  { name: 'Visit', k: 'tab.visit' as Key, href: '/contact', icon: MapPin },
                  { name: 'Apply', k: 'tab.apply' as Key, href: APPLY_URL, icon: PenSquare, ext: APPLY_URL.startsWith('http') },
                  { name: 'ERP Login', k: 'util.erp' as Key, href: school.erpUrl, icon: UserRound, ext: true },
                ].map((l) => (
                  <li key={l.name}>
                    <Link
                      href={l.href}
                      {...(l.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="inline-flex items-center gap-4 text-[14px] font-semibold uppercase tracking-[0.2em] hover:text-yellow"
                    >
                      <l.icon size={22} strokeWidth={1.6} className="text-yellow" /> <T k={l.k} />
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mb-3 text-[13px] text-white/70"><T k="footer.newsletter" /></p>
              <NewsletterForm />
            </div>
          </div>

          {/* shape row */}
          <div aria-hidden className="mt-6 flex flex-wrap items-center gap-4 md:justify-end">
            <Shape name="bars" className="h-10 w-10 text-purple" />
            <Shape name="steps" className="h-10 w-10 text-pink" />
            <Shape name="bowtie" className="h-10 w-10 text-blue" />
            <Shape name="pyramid" className="h-10 w-10 text-yellow" />
            <Shape name="chevrons" className="h-10 w-10 text-green" />
            <Shape name="clover" className="h-10 w-10 text-coral" />
          </div>
        </div>

        {/* bottom bar */}
        <div className="bg-navy-deep/80">
          <div className="mx-auto flex max-w-[1300px] flex-col items-center justify-between gap-6 px-6 py-7 text-center md:flex-row md:text-left">
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-0 text-[12px] sm:gap-x-8 sm:gap-y-3 font-semibold uppercase tracking-[0.18em]">
              <li><Link href="/sitemap.xml" className="inline-block py-3 hover:text-yellow sm:py-0"><T k="footer.sitemap" /></Link></li>
              <li><Link href="/privacy-policy" className="inline-block py-3 hover:text-yellow sm:py-0"><T k="footer.privacy" /></Link></li>
              {footerPages()
                .filter((p) => p.slug !== 'privacy-policy' && p.slug !== 'terms')
                .map((p) => (
                  <li key={p.slug}><Link href={`/${p.slug}`} className="inline-block py-3 hover:text-yellow sm:py-0">{p.title}</Link></li>
                ))}
              <li><Link href="/terms" className="inline-block py-3 hover:text-yellow sm:py-0"><T k="footer.terms" /></Link></li>
              <li className="font-normal normal-case tracking-normal text-white/60">© {new Date().getFullYear()} Gyan Niketan School</li>
            </ul>
            <div className="flex items-center gap-2 text-lg sm:gap-6">
              <a href={school.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-11 w-11 items-center justify-center hover:text-yellow sm:h-auto sm:w-auto">
                <BrandIcon name="instagram" />
              </a>
              <a href={school.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-11 w-11 items-center justify-center hover:text-yellow sm:h-auto sm:w-auto">
                <BrandIcon name="facebook-f" />
              </a>
              <a href={school.social.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="flex h-11 w-11 items-center justify-center hover:text-yellow sm:h-auto sm:w-auto">
                <BrandIcon name="youtube" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
