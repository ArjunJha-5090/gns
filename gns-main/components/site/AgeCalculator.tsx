'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLang } from '@/components/i18n/LangProvider';
import type { Admissions } from '@/lib/content';

/** Years + months between dob and the cutoff date (month-day) of the given year. */
function ageOn(dob: string, year: number, cutoff: string) {
  const [by, bm, bd] = dob.split('-').map(Number);
  const [cm, cd] = cutoff.split('-').map(Number);
  let years = year - by;
  let months = cm - bm;
  if (cd < bd) months -= 1;
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months };
}

export default function AgeCalculator({ rules, cutoff, note }: { rules: Admissions['ageRules']; cutoff: string; note: string }) {
  const { t } = useLang();
  const thisYear = new Date().getFullYear();
  const [dob, setDob] = useState('');
  const [year, setYear] = useState(thisYear + (new Date().getMonth() >= 3 ? 1 : 0));

  const result = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null;
    const age = ageOn(dob, year, cutoff);
    if (age.years < 0) return null;
    const sorted = [...rules].sort((a, b) => a.minAge - b.minAge);
    let match: string | null = null;
    for (const r of sorted) if (age.years >= r.minAge) match = r.className;
    const top = sorted[sorted.length - 1];
    const extra = top && age.years > top.minAge ? age.years - top.minAge : 0;
    return { age, match, extra };
  }, [dob, year, cutoff, rules]);

  const [cm, cd] = cutoff.split('-').map(Number);
  const cutoffLabel = new Date(Date.UTC(year, cm - 1, cd)).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  return (
    <div className="relative overflow-hidden bg-navy p-8 text-white md:p-12">
      <h3 className="text-[1.8rem] font-semibold tracking-tight md:text-[2.2rem]">{t('adm.age')}</h3>
      <p className="mt-3 max-w-md text-[15px] text-white/75">{t('adm.ageHelp')}</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-yellow">{t('adm.dob')}</span>
          <input
            type="date"
            value={dob}
            max={`${thisYear}-12-31`}
            onChange={(e) => setDob(e.target.value)}
            className="mt-2 w-full border-0 border-b-2 border-white/30 bg-transparent py-3 text-[17px] text-white outline-none [color-scheme:dark] focus:border-yellow"
          />
        </label>
        <label className="block">
          <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-yellow">{t('adm.session')}</span>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="mt-2 w-full border-0 border-b-2 border-white/30 bg-transparent py-3 text-[17px] text-white outline-none focus:border-yellow"
          >
            {[thisYear, thisYear + 1, thisYear + 2].map((y) => (
              <option key={y} value={y} className="text-navy">
                {y}–{String(y + 1).slice(2)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div aria-live="polite" className="mt-10 min-h-[120px]">
        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              key={`${dob}-${year}`}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-white/60">
                {t('adm.ageOn')} {cutoffLabel}: {result.age.years}y {result.age.months}m
              </p>
              {result.match ? (
                <p className="mt-3 text-[2.4rem] font-semibold leading-tight tracking-tight text-yellow md:text-[3rem]">
                  {t('adm.eligible')} {result.extra > 0 ? `Class ${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][Math.min(result.extra, 11)]}` : result.match}
                </p>
              ) : (
                <p className="mt-3 text-[1.4rem] font-semibold text-pink">{t('adm.tooYoung')}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="mt-6 text-[13px] leading-relaxed text-white/55">{note}</p>
    </div>
  );
}
