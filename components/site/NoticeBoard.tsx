'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Pin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLang, usePick } from '@/components/i18n/LangProvider';
import { dateParts, noticeLive } from '@/lib/dates';
import type { Notice } from '@/lib/content';

const localDay = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const catColor: Record<string, string> = {
  Admissions: 'bg-pink text-navy',
  Academic: 'bg-green text-navy',
  Exam: 'bg-purple text-white',
  Holiday: 'bg-yellow text-navy',
  Event: 'bg-blue text-white',
  General: 'bg-navy text-white',
};

export default function NoticeBoard({ items: all, limit, builtOn }: { items: Notice[]; limit?: number; builtOn: string }) {
  const { t } = useLang();
  const pick = usePick();
  // Scheduled and expiring notices: filtered by the build date on the server, then by today's date in the browser.
  const [day, setDay] = useState(builtOn);
  useEffect(() => {
    const id = setTimeout(() => setDay(localDay()), 0);
    return () => clearTimeout(id);
  }, []);
  const items = all.filter((n) => noticeLive(n, day));
  const cats = Array.from(new Set(items.map((n) => n.category).filter(Boolean)));
  const [cat, setCat] = useState<string>('');
  const shown = items.filter((n) => !cat || n.category === cat).slice(0, limit ?? items.length);

  return (
    <div>
      {!limit && cats.length > 1 && (
        <div className="mb-10 flex flex-wrap gap-2">
          {['', ...cats].map((c) => (
            <button
              key={c || 'all'}
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={`rounded-full border-2 px-5 py-2 text-[13px] font-semibold transition-colors ${
                cat === c ? 'border-navy bg-navy text-white' : 'border-navy/15 text-navy hover:border-navy'
              }`}
            >
              {c || t('common.all')}
            </button>
          ))}
        </div>
      )}
      {shown.length === 0 && <p className="text-ink">—</p>}
      <ul className="grid gap-4">
        <AnimatePresence initial={false}>
          {shown.map((n) => {
            const d = dateParts(n.date);
            return (
              <motion.li
                key={n.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                className="group grid grid-cols-[84px_1fr] gap-6 border border-navy/10 bg-white p-6 transition-shadow hover:shadow-[0_30px_60px_-40px_rgba(0,39,99,0.6)] md:grid-cols-[110px_1fr_auto] md:items-center md:p-8"
              >
                <div className="text-center text-navy">
                  <span className="block text-[2.8rem] font-light leading-none tracking-[-0.05em] md:text-[3.4rem]">{d.day}</span>
                  <span className="mt-1 block text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-ink">
                    {d.monthShort} {d.year}
                  </span>
                </div>
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    {n.pinned && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#c8241f] px-3 py-1 text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
                        <Pin size={11} /> {t('common.pinned')}
                      </span>
                    )}
                    {n.category && (
                      <span className={`rounded-full px-3 py-1 text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] ${catColor[n.category] ?? 'bg-mist text-navy'}`}>
                        {n.category}
                      </span>
                    )}
                  </div>
                  <h3 className="text-[1.25rem] font-semibold leading-snug text-navy md:text-[1.4rem]">{pick(n.title, n.titleHi)}</h3>
                  {n.body && <p className="mt-2 text-[15px] leading-relaxed text-ink">{pick(n.body, n.bodyHi)}</p>}
                </div>
                {n.link && (
                  <Link
                    href={n.link}
                    className="col-span-2 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-blue md:col-span-1"
                  >
                    {t('common.readMore')} <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}
