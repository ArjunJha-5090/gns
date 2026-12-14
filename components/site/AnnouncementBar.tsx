'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Megaphone, X } from 'lucide-react';
import settings from '@/content/settings.json';

/** Floating announcement (edited in /admin → Settings). Dismissal is remembered per message. */
export default function AnnouncementBar() {
  const a = settings.announcement;
  const path = usePathname();
  const [show, setShow] = useState(false);
  // On phones, tuck the bar away while the visitor scrolls down so it never covers what they read.
  const [tucked, setTucked] = useState(false);

  useEffect(() => {
    if (!show) return;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setTucked(y > last && y > 200);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [show]);
  const id = `gns-ann-${a?.text?.length ?? 0}-${(a?.text ?? '').slice(0, 24)}`;

  useEffect(() => {
    if (!a?.enabled || !a.text) return;
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(id) === '1';
    } catch {}
    if (dismissed) return;
    const t = setTimeout(() => setShow(true), 2600);
    return () => clearTimeout(t);
  }, [a, id]);

  if (path?.startsWith('/admin')) return null;

  const close = () => {
    setShow(false);
    try {
      localStorage.setItem(id, '1');
    } catch {}
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="region"
          aria-label="Announcement"
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          data-tucked={tucked || undefined}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 26 }}
          className="fixed bottom-3 left-3 right-[84px] z-[60] flex items-center gap-2.5 bg-navy py-1.5 pl-2 pr-1 text-white shadow-[0_20px_50px_-20px_rgba(0,20,60,0.6)] transition-transform duration-300 data-[tucked]:translate-y-[calc(100%+24px)] sm:bottom-4 sm:left-4 sm:right-auto sm:max-w-[560px] sm:gap-4 sm:py-3 sm:pl-4 sm:pr-3 sm:data-[tucked]:translate-y-0"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-yellow text-navy sm:h-10 sm:w-10">
            <Megaphone size={16} />
          </span>
          <p className="flex min-w-0 flex-1 items-center gap-2 text-[13px] leading-snug sm:block sm:text-[14px]">
            <span className="min-w-0 truncate sm:whitespace-normal">{a.text}</span>{' '}
            {a.link && (
              <Link href={a.link} onClick={close} className="inline-flex shrink-0 items-center gap-1 py-2 font-semibold text-yellow hover:underline sm:py-0.5">
                {a.linkLabel || 'Learn more'} <ArrowRight size={14} />
              </Link>
            )}
          </p>
          <button onClick={close} aria-label="Dismiss announcement" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-white/10">
            <X size={18} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
