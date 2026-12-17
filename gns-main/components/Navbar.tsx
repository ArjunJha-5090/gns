'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ArrowUpRight, UserRound, CreditCard, Phone, Mail, MapPin } from 'lucide-react';
import Shape, { type ShapeName } from '@/components/Shape';
import { school } from '@/lib/site-data';
import { useLang, usePick, LangToggle } from '@/components/i18n/LangProvider';
import type { Key } from '@/lib/i18n';
import menuJson from '@/content/menu.json';
import type { Menu } from '@/lib/content';
import BrandIcon from '@/components/BrandIcon';
import { applyLink, ADMISSIONS_OPEN, ADMISSION_SESSION } from '@/lib/apply';

const look: { shape: ShapeName; color: string }[] = [
  { shape: 'bowtie', color: 'text-blue' },
  { shape: 'book', color: 'text-green' },
  { shape: 'chevrons', color: 'text-pink' },
  { shape: 'pyramid', color: 'text-yellow' },
  { shape: 'clover', color: 'text-coral' },
  { shape: 'circle', color: 'text-purple' },
];
/** Main menu, edited in /admin → Main menu. */
const groups = (menuJson as Menu).groups.map((g, k) => ({ ...g, ...look[k % look.length] }));

const utility: { k: Key; href: string; icon: typeof UserRound }[] = [
  { k: 'util.erp', href: school.erpUrl, icon: UserRound },
  { k: 'util.fees', href: school.feesUrl, icon: CreditCard },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // Pages without a dark full-bleed hero need dark brand text before scrolling.
  const [lightTop, setLightTop] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLightTop(pathname !== '/' && !document.querySelector('.page-hero')), 0);
    return () => clearTimeout(t);
  }, [pathname]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { t } = useLang();
  const pick = usePick();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setOpen(false), 0);
    return () => clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className={`fixed inset-x-0 top-0 ${open ? 'z-[130]' : 'z-50'}`}>
      <div
        className={`flex items-stretch justify-between transition-all duration-500 ${
          scrolled ? 'bg-white shadow-[0_10px_40px_-18px_rgba(0,39,99,0.45)]' : 'bg-transparent md:px-[15px] md:pt-[15px]'
        }`}
      >
        {/* Brand */}
        <Link
          href="/"
          aria-label="Gyan Niketan School — home"
          className={`flex min-w-0 items-center gap-2.5 pl-4 pr-2 transition-all duration-500 sm:gap-4 sm:px-5 md:px-8 ${scrolled ? 'py-2' : 'py-4 md:py-7'}`}
        >
          <Image
            src="/logo.png"
            alt=""
            width={64}
            height={64}
            loading="eager"
            className={`rounded-full bg-white object-contain p-1 shadow-md transition-all duration-500 ${
              scrolled ? 'h-10 w-10 sm:h-11 sm:w-11' : 'h-11 w-11 sm:h-12 sm:w-12 md:h-16 md:w-16'
            }`}
          />
          <span
            className={`font-semibold leading-[1.15] transition-colors duration-500 ${
              scrolled || lightTop ? 'text-navy' : 'text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.35)]'
            } whitespace-nowrap text-[14px] sm:text-[15px] md:text-[19px]`}
          >
            Gyan Niketan
            <br />
            School, Patna
          </span>
        </Link>

        {/* Utility box */}
        <div
          className={`flex shrink-0 items-center gap-1 bg-white px-2 transition-all duration-500 sm:px-5 md:gap-2 md:px-8 ${
            scrolled ? '' : 'md:h-[92px] md:self-start'
          }`}
        >
          {ADMISSIONS_OPEN && (
            <a
              {...applyLink}
              className="adm-flash mr-1 hidden items-center gap-2 rounded-full px-4 py-2 text-[12px] font-bold uppercase tracking-[0.12em] lg:inline-flex"
            >
              <span aria-hidden className="adm-dot h-2 w-2 rounded-full bg-current" />
              {t('adm.flash')} {ADMISSION_SESSION}
              <ArrowRight size={14} strokeWidth={2.4} aria-hidden />
            </a>
          )}
          <Link
            href="/mandatory-disclosure"
            className="cbse-flash mr-1 hidden items-center gap-2 rounded-full px-4 py-2 text-[12px] font-bold uppercase tracking-[0.12em] md:inline-flex"
          >
            <span aria-hidden className="cbse-dot h-2 w-2 rounded-full bg-current" />
            <span className="xl:hidden">{t('nav.cbseDisclosureShort')}</span>
            <span className="hidden xl:inline">{t('nav.cbseDisclosure')}</span>
          </Link>
          {utility.map((u) => (
            <span key={u.k} className="hidden items-center lg:flex">
              <a
                href={u.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:text-blue"
              >
                <u.icon size={17} strokeWidth={1.8} />
                {t(u.k)}
              </a>
              <span aria-hidden className="mx-2 h-5 w-px bg-ink/30" />
            </span>
          ))}
          <LangToggle className="inline-flex h-10 items-center rounded-full bg-mist px-3 text-[13px] font-semibold text-ink transition-colors hover:bg-blue hover:text-white" />
          <a
            href={school.phoneHref}
            aria-label={`Call ${school.phone}`}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-mist text-ink transition-colors hover:bg-blue hover:text-white lg:hidden"
          >
            <Phone size={16} />
          </a>
          <button
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={t('util.menu')}
            className="group inline-flex h-11 min-w-11 items-center justify-center gap-3 px-2.5 text-[13px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:text-blue sm:px-3"
          >
            <span className="flex w-[22px] flex-col gap-[5px]" aria-hidden>
              <span className="h-[2px] w-full bg-current" />
              <span className="h-[2px] w-full bg-current transition-all group-hover:w-2/3" />
              <span className="h-[2px] w-full bg-current" />
            </span>
            <span className="hidden sm:inline">{t('util.menu')}</span>
          </button>
        </div>
      </div>

      {/* Phones: flashing admissions ribbon under the bar, folds away once you scroll */}
      {ADMISSIONS_OPEN && (
        <a
          {...applyLink}
          aria-hidden={scrolled || undefined}
          tabIndex={scrolled ? -1 : undefined}
          className={`adm-flash flex items-center justify-center gap-2 overflow-hidden text-[12.5px] font-bold uppercase tracking-[0.08em] transition-all duration-500 lg:hidden ${
            scrolled ? 'pointer-events-none h-0 opacity-0' : 'h-9 opacity-100'
          }`}
        >
          <span aria-hidden className="adm-dot h-2 w-2 rounded-full bg-current" />
          {t('adm.flash')} {ADMISSION_SESSION}
          <span className="underline underline-offset-2">{t('util.apply')}</span>
          <ArrowRight size={14} strokeWidth={2.4} aria-hidden />
        </a>
      )}

      {/* Full-screen menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[120] overflow-y-auto bg-navy text-white"
          >
            {/* decorative shapes */}
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
              <Shape name="quarters" className="absolute -bottom-24 -right-24 h-[380px] w-[380px] text-blue/60" />
              <Shape name="chevrons" className="absolute bottom-20 right-[340px] hidden h-24 w-24 text-yellow lg:block" />
              <Shape name="ring" className="absolute -bottom-20 -left-20 h-48 w-48 text-purple/50" />
            </div>

            <div className="relative mx-auto flex min-h-full max-w-[1400px] flex-col px-6 pb-14 md:px-12">
              <div className="flex items-center justify-between py-6 md:py-8">
                <Link href="/" className="flex items-center gap-4" onClick={() => setOpen(false)}>
                  <Image src="/logo.png" alt="" width={56} height={56} className="h-14 w-14 rounded-full bg-white p-1" />
                  <span className="text-lg font-semibold leading-tight">
                    Gyan Niketan
                    <br />
                    School, Patna
                  </span>
                </Link>
                <button
                  ref={closeRef}
                  onClick={() => setOpen(false)}
                  className="group inline-flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.18em] text-white/80 hover:text-yellow"
                >
                  {t('util.close')}
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 transition-colors group-hover:border-yellow">
                    <X size={20} />
                  </span>
                </button>
              </div>

              <Link
                href="/mandatory-disclosure"
                onClick={() => setOpen(false)}
                className="cbse-flash mt-2 inline-flex items-center gap-2.5 self-start rounded-full px-5 py-3 text-[13px] font-bold uppercase tracking-[0.12em]"
              >
                <span aria-hidden className="cbse-dot h-2 w-2 rounded-full bg-current" />
                {t('nav.cbseDisclosure')}
                <ArrowUpRight size={16} strokeWidth={2.2} />
              </Link>

              <div className="grid flex-1 gap-12 pt-6 lg:grid-cols-[1fr_320px] lg:gap-20 lg:pt-12">
                <nav aria-label="Primary" className="grid gap-x-10 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
                  {groups.map((g, gi) => (
                    <motion.div
                      key={g.label + gi}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.25 + gi * 0.06, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Link href={g.href} className="group mb-5 inline-flex items-center gap-3">
                        <Shape name={g.shape} className={`h-7 w-7 ${g.color}`} />
                        <span className="text-[28px] font-medium leading-none tracking-tight transition-colors group-hover:text-yellow md:text-[34px]">
                          {pick(g.label, g.labelHi)}
                        </span>
                      </Link>
                      <ul className="space-y-2.5 border-l border-white/15 pl-10">
                        {g.children.map((c) => (
                          <li key={c.href + c.label}>
                            <Link
                              href={c.href}
                              className={`text-[15px] transition-colors hover:text-yellow ${
                                pathname === c.href ? 'text-yellow' : 'text-white/75'
                              }`}
                            >
                              {pick(c.label, c.labelHi)}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  ))}
                </nav>

                <motion.aside
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.45, duration: 0.6 }}
                  className="space-y-8 border-t border-white/15 pt-10 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0"
                >
                  <div className="flex flex-wrap gap-3">
                    <a {...applyLink} className="btn-primary">{t('util.apply')}</a>
                    <LangToggle className="rounded-full border-2 border-white/40 px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:border-yellow hover:text-yellow" />
                  </div>
                  <ul className="space-y-3">
                    {utility.map((u) => (
                      <li key={u.k}>
                        <a
                          href={u.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.16em] text-white/85 hover:text-yellow"
                        >
                          <u.icon size={16} /> {t(u.k)} <ArrowUpRight size={13} />
                        </a>
                      </li>
                    ))}
                  </ul>
                  <ul className="space-y-4 text-[15px] text-white/75">
                    <li className="flex gap-3">
                      <MapPin size={18} className="mt-0.5 shrink-0 text-yellow" />
                      <span>{school.address}</span>
                    </li>
                    <li className="flex gap-3">
                      <Phone size={18} className="shrink-0 text-yellow" />
                      <a href={school.phoneHref} className="hover:text-white">{school.phone}</a>
                    </li>
                    <li className="flex gap-3">
                      <Mail size={18} className="shrink-0 text-yellow" />
                      <a href={`mailto:${school.email}`} className="hover:text-white">{school.email}</a>
                    </li>
                  </ul>
                  <div className="flex gap-3">
                    {(
                      [
                        ['facebook-f', school.social.facebook, 'Facebook'],
                        ['instagram', school.social.instagram, 'Instagram'],
                        ['youtube', school.social.youtube, 'YouTube'],
                      ] as const
                    ).map(([icon, href, label]) => (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 transition-colors hover:border-yellow hover:bg-yellow hover:text-navy"
                      >
                        <BrandIcon name={icon} />
                      </a>
                    ))}
                  </div>
                </motion.aside>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
