'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarCheck2, CheckCircle2, ChevronLeft, ChevronRight, Clock, Send } from 'lucide-react';
import { useLang } from '@/components/i18n/LangProvider';
import { sendForm } from '@/lib/forms';
import { track } from '@/lib/track';
import type { Visit } from '@/lib/content';

const field =
  'w-full border-0 border-b-2 border-navy/20 bg-transparent px-0 py-3 text-[16px] text-navy outline-none transition-colors placeholder:text-ink/50 focus:border-blue';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Lets parents pick an open day and time slot, then sends the request to the school office. */
export default function VisitBooking({ visit, closed, classes }: { visit: Visit; closed: string[]; classes: string[] }) {
  const { t, lang } = useLang();
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => {
    const id = setTimeout(() => setToday(new Date()), 0);
    return () => clearTimeout(id);
  }, []);
  const [month, setMonth] = useState(0);
  const [day, setDay] = useState('');
  const [slot, setSlot] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'mailto' | 'error'>('idle');

  const closedSet = useMemo(() => new Set([...closed, ...visit.blockedDates]), [closed, visit.blockedDates]);
  const { first, last } = useMemo(() => {
    if (!today) return { first: '', last: '' };
    const a = new Date(today);
    a.setDate(a.getDate() + Math.max(0, visit.minDaysAhead));
    const b = new Date(today);
    b.setDate(b.getDate() + Math.max(7, visit.maxDaysAhead));
    return { first: iso(a), last: iso(b) };
  }, [today, visit.minDaysAhead, visit.maxDaysAhead]);

  const view = useMemo(() => {
    if (!today) return null;
    const m = new Date(today.getFullYear(), today.getMonth() + month, 1);
    const pad = (m.getDay() + 6) % 7; // Monday first
    const days: (null | { date: string; n: number; open: boolean; dow: number })[] = Array(pad).fill(null);
    const count = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    for (let n = 1; n <= count; n++) {
      const d = new Date(m.getFullYear(), m.getMonth(), n);
      const date = iso(d);
      const open = d.getDay() !== 0 && date >= first && date <= last && !closedSet.has(date);
      days.push({ date, n, open, dow: d.getDay() });
    }
    return { label: m.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'long', year: 'numeric' }), days, canNext: iso(new Date(m.getFullYear(), m.getMonth() + 1, 1)) <= last };
  }, [today, month, first, last, closedSet, lang]);

  const slots = day ? (new Date(day + 'T00:00').getDay() === 6 ? visit.saturdaySlots : visit.slots) : [];
  const pretty = day ? new Date(day + 'T00:00').toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long' }) : '';

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!day || !slot) return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    setState('sending');
    const r = await sendForm(`Campus visit request – ${pretty}, ${slot}`, { visit_date: pretty, visit_time: slot, ...data });
    if (r === 'error') return setState('error');
    track('visit_booked');
    setState(r);
  }

  if (state === 'sent' || state === 'mailto')
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} role="status" className="bg-green p-10 text-navy md:p-14">
        <CheckCircle2 size={44} />
        <h2 className="mt-6 text-[2.2rem] font-semibold leading-tight tracking-tight">{t('visit.thanks')}</h2>
        <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-navy">
          {pretty} · {slot}. {state === 'sent' ? t('visit.confirm') : t('form.mailto')}
        </p>
      </motion.div>
    );

  return (
    <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
      {/* 1. day */}
      <div>
        <p className="mb-5 flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.2em] text-blue">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue text-white">1</span> {t('visit.pickDay')}
        </p>
        <div className="border border-navy/10 bg-white p-5 sm:p-7">
          <div className="mb-5 flex items-center justify-between">
            <button type="button" onClick={() => setMonth((m) => Math.max(0, m - 1))} disabled={month === 0} aria-label={t('visit.prev')} className="rounded-full p-2 text-navy hover:bg-mist disabled:opacity-30">
              <ChevronLeft size={20} />
            </button>
            <p className="text-[1.2rem] font-semibold text-navy" aria-live="polite">{view?.label ?? ' '}</p>
            <button type="button" onClick={() => setMonth((m) => m + 1)} disabled={!view?.canNext} aria-label={t('visit.next')} className="rounded-full p-2 text-navy hover:bg-mist disabled:opacity-30">
              <ChevronRight size={20} />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1.5 text-center" role="group" aria-label={t('visit.pickDay')}>
            {(lang === 'hi' ? ['सो', 'मं', 'बु', 'गु', 'शु', 'श', 'र'] : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']).map((d) => (
              <span key={d} className="pb-2 text-[12px] sm:text-[11px] font-semibold uppercase tracking-wider text-ink">{d}</span>
            ))}
            {view?.days.map((d, k) =>
              d ? (
                <button
                  key={d.date}
                  type="button"
                  disabled={!d.open}
                  aria-pressed={day === d.date}
                  aria-label={d.date}
                  onClick={() => {
                    setDay(d.date);
                    setSlot('');
                  }}
                  className={`aspect-square rounded-full text-[15px] font-medium transition ${
                    day === d.date ? 'bg-navy text-white' : d.open ? 'text-navy hover:bg-yellow' : 'cursor-not-allowed text-ink/25 line-through decoration-1'
                  }`}
                >
                  {d.n}
                </button>
              ) : (
                <span key={`p${k}`} />
              ),
            )}
          </div>
          <p className="mt-5 text-[13px] leading-relaxed text-ink">{t('visit.closedNote')}</p>
        </div>
      </div>

      {/* 2. time + 3. details */}
      <div>
        <p className="mb-5 flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.2em] text-blue">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue text-white">2</span> {t('visit.pickTime')}
        </p>
        <AnimatePresence mode="wait">
          {day ? (
            <motion.div key={day} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-wrap gap-2">
              {slots.map((s) => (
                <button key={s} type="button" aria-pressed={slot === s} onClick={() => setSlot(s)} className={`inline-flex items-center gap-2 rounded-full border-2 px-5 py-2.5 text-[14px] font-semibold transition ${slot === s ? 'border-navy bg-navy text-white' : 'border-navy/15 text-navy hover:border-navy'}`}>
                  <Clock size={14} /> {s}
                </button>
              ))}
            </motion.div>
          ) : (
            <p className="text-[15px] text-ink">{t('visit.pickDayFirst')}</p>
          )}
        </AnimatePresence>

        <p className="mb-5 mt-10 flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.2em] text-blue">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue text-white">3</span> {t('visit.details')}
        </p>
        <form onSubmit={submit} className="grid gap-6 sm:grid-cols-2">
          <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />
          <label className="block">
            <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">{t('form.parent')}</span>
            <input required name="parent" autoComplete="name" className={field} />
          </label>
          <label className="block">
            <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">{t('form.phone')}</span>
            <input required name="phone" type="tel" autoComplete="tel" pattern="[0-9+\-\s]{8,}" className={field} />
          </label>
          <label className="block">
            <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">{t('form.class')}</span>
            <select name="class" className={field} defaultValue="">
              <option value="">—</option>
              {classes.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">{t('visit.people')}</span>
            <select name="visitors" className={field} defaultValue="2">
              {['1', '2', '3', '4', '5+'].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">{t('form.email')}</span>
            <input name="email" type="email" autoComplete="email" className={field} />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">{t('visit.questions')}</span>
            <textarea name="message" rows={3} className={`${field} resize-y`} />
          </label>
          <div className="sm:col-span-2">
            <button type="submit" disabled={!day || !slot || state === 'sending'} className="btn-primary disabled:opacity-50">
              {state === 'sending' ? <Send size={15} /> : <CalendarCheck2 size={16} />} {state === 'sending' ? t('form.sending') : day && slot ? `${t('visit.book')} · ${pretty}, ${slot}` : t('visit.book')}
            </button>
            {state === 'error' && <p role="alert" className="mt-4 text-[14px] text-coral">{t('form.error')}</p>}
          </div>
        </form>
      </div>
    </div>
  );
}
