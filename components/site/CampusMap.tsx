'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { paletteBg } from '@/lib/palette';
import type { Campus } from '@/lib/content';

const hex: Record<string, string> = {
  blue: '#0064ec', green: '#28b27c', purple: '#7b4fd6', pink: '#ff9fd0', yellow: '#ffc548', coral: '#ff6b5a', navy: '#002763',
};

/** Illustrated campus plan with tappable hotspots. Positions (x/y %) come from content/campus.json. */
export default function CampusMap({ campus }: { campus: Campus }) {
  const [active, setActive] = useState(campus.spots[0]?.id ?? '');
  const spot = campus.spots.find((s) => s.id === active);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#dff1e6]">
        <svg viewBox="0 0 100 75" className="absolute inset-0 h-full w-full" aria-hidden preserveAspectRatio="none">
          <rect x="3" y="3" width="94" height="69" rx="2" fill="none" stroke="#002763" strokeOpacity=".15" strokeWidth=".6" strokeDasharray="2 1.2" />
          <path d="M50 75 L50 45 Q50 40 45 40 L10 40 M50 45 Q50 40 55 40 L92 40 M50 40 L50 12" stroke="#fff" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <ellipse cx="66" cy="54" rx="14" ry="8" fill="#9ad8b4" />
          <ellipse cx="66" cy="54" rx="10" ry="5" fill="none" stroke="#fff" strokeWidth=".5" />
          {[[12, 10], [20, 66], [90, 12], [8, 30], [94, 58], [40, 68]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.6" fill="#28b27c" opacity=".55" />
          ))}
        </svg>
        {campus.spots.map((s) => {
          const on = s.id === active;
          return (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              aria-pressed={on}
              aria-label={s.label}
              className="group absolute -translate-x-1/2 -translate-y-1/2 focus-visible:outline-none"
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
            >
              <span
                className={`relative flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-white shadow-lg transition-transform duration-300 group-hover:scale-125 group-focus-visible:scale-125 md:h-11 md:w-11 ${on ? 'scale-125' : ''}`}
                style={{ background: hex[s.color] ?? hex.blue }}
              >
                {on && <span className="absolute inset-0 animate-ping rounded-full opacity-60" style={{ background: hex[s.color] ?? hex.blue }} />}
              </span>
              <span
                className={`pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-navy px-3 py-1 text-[12px] sm:text-[11px] font-semibold text-white transition-opacity md:text-[12px] ${
                  on ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                }`}
              >
                {s.label}
              </span>
            </button>
          );
        })}
        <p className="absolute bottom-3 left-4 text-[12px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-navy/60">Tap a building on the map</p>
      </div>

      <div aria-live="polite">
        <AnimatePresence mode="wait">
          {spot && (
            <motion.article
              key={spot.id}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full flex-col bg-white shadow-[0_40px_80px_-50px_rgba(0,39,99,0.6)]"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                {spot.image && <Image src={spot.image} alt="" fill sizes="(min-width:1024px) 35vw, 100vw" className="object-cover" />}
                <span className={`absolute left-0 top-0 h-3 w-full ${paletteBg[spot.color] ?? 'bg-blue'}`} />
              </div>
              <div className="flex flex-1 flex-col p-8">
                <h2 className="text-[1.9rem] font-semibold tracking-tight text-navy">{spot.label}</h2>
                <p className="mt-4 flex-1 text-[16px] leading-[1.8] text-ink">{spot.desc}</p>
                {spot.link && (
                  <Link href={spot.link} className="mt-6 inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.18em] text-blue">
                    Learn more <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>

      <ul className="flex flex-wrap gap-2 lg:col-span-2">
        {campus.spots.map((s) => (
          <li key={s.id}>
            <button
              onClick={() => setActive(s.id)}
              className={`flex items-center gap-2 rounded-full border-2 px-4 py-2 text-[13px] font-semibold transition-colors ${
                s.id === active ? 'border-navy bg-navy text-white' : 'border-navy/15 text-navy hover:border-navy'
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: hex[s.color] ?? hex.blue }} /> {s.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
