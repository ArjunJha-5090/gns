'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calculator } from 'lucide-react';
import { useLang } from '@/components/i18n/LangProvider';
import type { Fees, Transport } from '@/lib/content';

const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

function Animated({ value }: { value: number }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span key={value} className="inline-block" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }} transition={{ duration: 0.35 }}>
        {inr(value)}
      </motion.span>
    </AnimatePresence>
  );
}

/** Estimates a family's yearly cost from the fee table, bus routes and hostel fee (all editable in /admin). */
export default function FeeCalculator({ fees, transport }: { fees: Fees; transport: Transport }) {
  const { t } = useLang();
  const [level, setLevel] = useState(0);
  const [route, setRoute] = useState(-1);
  const [hostel, setHostel] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [children, setChildren] = useState(1);

  const r = transport.routes[route];
  const askRoute = !!r && !r.fee;
  const askHostel = hostel && !fees.hostelAnnual;
  const lines = useMemo(() => {
    const out: { label: string; value: number; once?: boolean }[] = [{ label: `${t('calc.tuition')} — ${fees.rows[level]?.level ?? ''}`, value: fees.rows[level]?.annual ?? 0 }];
    if (r?.fee) out.push({ label: `${t('calc.bus')} — ${r.name}`, value: r.fee });
    if (hostel && fees.hostelAnnual) out.push({ label: t('calc.hostel'), value: fees.hostelAnnual });
    if (isNew && fees.admissionFee) out.push({ label: t('calc.admission'), value: fees.admissionFee, once: true });
    return out;
  }, [fees, level, r, hostel, isNew, t]);

  const yearly = lines.filter((l) => !l.once).reduce((a, l) => a + l.value, 0) * children;
  const firstYear = yearly + lines.filter((l) => l.once).reduce((a, l) => a + l.value, 0) * children;
  const n = Math.max(1, parseInt(fees.installments || '4', 10) || 4);

  const chip = (on: boolean) => `rounded-full border-2 px-4 py-2 text-[14px] font-semibold transition ${on ? 'border-navy bg-navy text-white' : 'border-navy/15 text-navy hover:border-navy'}`;

  return (
    <div className="grid overflow-hidden border border-navy/10 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-8 bg-white p-7 sm:p-10">
        <fieldset>
          <legend className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">{t('calc.class')}</legend>
          <div className="flex flex-wrap gap-2">
            {fees.rows.map((row, k) => (
              <button key={row.level} type="button" aria-pressed={level === k} onClick={() => setLevel(k)} className={chip(level === k)}>
                {row.classes || row.level}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block">
          <span className="mb-3 block text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">{t('calc.busRoute')}</span>
          <select value={route} onChange={(e) => setRoute(Number(e.target.value))} className="w-full border-0 border-b-2 border-navy/20 bg-transparent py-3 text-[16px] text-navy outline-none focus:border-blue">
            <option value={-1}>{t('calc.noBus')}</option>
            {transport.routes.map((x, k) => (
              <option key={x.name} value={k}>
                {x.name}
                {x.fee ? ` — ${inr(x.fee)}` : ''}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <label className="flex cursor-pointer items-center gap-3 text-[15px] text-navy">
            <input type="checkbox" checked={hostel} onChange={(e) => setHostel(e.target.checked)} className="h-5 w-5 accent-blue" /> {t('calc.hostelQ')}
          </label>
          <label className="flex cursor-pointer items-center gap-3 text-[15px] text-navy">
            <input type="checkbox" checked={isNew} onChange={(e) => setIsNew(e.target.checked)} className="h-5 w-5 accent-blue" /> {t('calc.newQ')}
          </label>
        </div>
        <fieldset>
          <legend className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">{t('calc.children')}</legend>
          <div className="flex gap-2">
            {[1, 2, 3].map((c) => (
              <button key={c} type="button" aria-pressed={children === c} onClick={() => setChildren(c)} className={chip(children === c)}>
                {c}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="relative bg-yellow p-7 text-navy sm:p-10" aria-live="polite">
        <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em]">
          <Calculator size={16} /> {t('calc.estimate')}
        </p>
        <p className="mt-4 overflow-hidden text-[3.4rem] font-light leading-none tracking-[-0.05em] sm:text-[4rem]">
          <Animated value={yearly} />
        </p>
        <p className="mt-2 text-[14px]">{t('calc.perYear')}{children > 1 ? ` · ${children} ${t('calc.kids')}` : ''}</p>
        <ul className="mt-8 space-y-2 border-t border-navy/15 pt-6 text-[14px]">
          {lines.map((l) => (
            <li key={l.label} className="flex justify-between gap-4">
              <span>
                {l.label}
                {l.once ? ` (${t('calc.once')})` : ''}
              </span>
              <span className="font-semibold tabular-nums">{inr(l.value * children)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-navy/15 pt-6">
          <div>
            <p className="text-[12px] uppercase tracking-[0.16em]">{t('calc.firstYear')}</p>
            <p className="mt-1 text-[1.4rem] font-semibold tabular-nums">{inr(firstYear)}</p>
          </div>
          <div>
            <p className="text-[12px] uppercase tracking-[0.16em]">
              {n} {t('calc.instalments')}
            </p>
            <p className="mt-1 text-[1.4rem] font-semibold tabular-nums">{inr(yearly / n)}</p>
          </div>
        </div>
        {(askRoute || askHostel) && <p className="mt-6 rounded bg-white/50 p-3 text-[13px] leading-relaxed">{t('calc.ask')}</p>}
        <p className="mt-6 text-[12px] leading-relaxed text-navy/70">{t('calc.disclaimer')}</p>
      </div>
    </div>
  );
}
