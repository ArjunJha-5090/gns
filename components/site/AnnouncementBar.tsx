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
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 26 }}
          className="fixed bottom-4 left-4 right-[88px] z-[60] flex items-center gap-4 bg-navy py-3 pl-4 pr-3 text-white shadow-[0_30px_60px_-20px_rgba(0,20,60,0.6)] sm:right-auto sm:max-w-[560px]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-yellow text-navy">
            <Megaphone size={18} />
          </span>
          <p className="flex-1 text-[14px] leading-snug">
            {a.text}{' '}
            {a.link && (
              <Link href={a.link} onClick={close} className="inline-flex items-center gap-1 font-semibold text-yellow hover:underline">
                {a.linkLabel || 'Learn more'} <ArrowRight size={14} />
              </Link>
            )}
          </p>
          <button onClick={close} aria-label="Dismiss announcement" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-white/10">
            <X size={18} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
