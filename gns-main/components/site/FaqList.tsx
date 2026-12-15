'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Faq } from '@/lib/content';

export default function FaqList({ items, filter = true }: { items: Faq[]; filter?: boolean }) {
  const cats = ['All', ...Array.from(new Set(items.map((f) => f.category).filter(Boolean)))];
  const [cat, setCat] = useState('All');
  const [open, setOpen] = useState<number | null>(0);
  const shown = items.filter((f) => cat === 'All' || f.category === cat);

  return (
    <div>
      {filter && cats.length > 2 && (
        <div className="mb-10 flex flex-wrap gap-2" role="tablist" aria-label="FAQ categories">
          {cats.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={cat === c}
              onClick={() => {
                setCat(c);
                setOpen(null);
              }}
              className={`rounded-full border-2 px-5 py-2 text-[13px] font-semibold transition-colors ${
                cat === c ? 'border-navy bg-navy text-white' : 'border-navy/15 text-navy hover:border-navy'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      <ul className="border-t border-navy/15">
        {shown.map((f, i) => {
          const isOpen = open === i;
          return (
            <li key={f.q} className="border-b border-navy/15">
              <button
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-start justify-between gap-6 py-6 text-left text-[1.15rem] font-semibold text-navy md:text-[1.3rem]"
              >
                {f.q}
                <Plus size={24} className={`mt-1 shrink-0 text-blue transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-3xl pb-7 text-[16px] leading-[1.8] text-ink">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
