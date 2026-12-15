'use client';

import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Quote, Send } from 'lucide-react';
import { useLang } from '@/components/i18n/LangProvider';
import { sendForm } from '@/lib/forms';
import { track } from '@/lib/track';
import type { Timeline } from '@/lib/content';

const tones = ['bg-yellow text-navy', 'bg-blue text-white', 'bg-pink text-navy', 'bg-green text-navy', 'bg-purple text-white', 'bg-mist text-navy'];
const field = 'w-full border-0 border-b-2 border-white/30 bg-transparent px-0 py-3 text-[16px] text-white outline-none transition-colors placeholder:text-white/50 focus:border-yellow';

export default function MemoryWall({ memories }: { memories: Timeline['memories'] }) {
  const { t } = useLang();
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'mailto' | 'error'>('idle');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    setState('sending');
    const r = await sendForm('40 years – a memory to share', data);
    if (r === 'error') return setState('error');
    track('memory_shared');
    setState(r);
    if (r === 'sent') form.reset();
  }

  return (
    <div>
      {memories.length > 0 ? (
        <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3">
          {memories.map((m, k) => (
            <motion.li
              key={m.name + k}
              className={`mb-5 break-inside-avoid p-8 ${tones[k % tones.length]}`}
              initial={{ opacity: 0, y: 40, rotate: k % 2 ? 1.5 : -1.5 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.7, delay: (k % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <Quote size={28} className="opacity-60" />
              <p className="mt-4 text-[17px] leading-[1.75]">{m.text}</p>
              <p className="mt-6 text-[14px] font-semibold">{m.name}</p>
              {m.batch && <p className="text-[13px] opacity-75">{m.batch}</p>}
            </motion.li>
          ))}
        </ul>
      ) : (
        <p className="max-w-xl text-[18px] leading-relaxed text-ink">{t('memories.empty')}</p>
      )}

      <div className="mt-16 bg-navy p-8 text-white sm:p-12">
        <h3 className="text-[2rem] font-semibold tracking-tight">{t('memories.share')}</h3>
        {state === 'sent' || state === 'mailto' ? (
          <p role="status" className="mt-6 flex items-start gap-3 text-[17px]">
            <CheckCircle2 className="mt-1 shrink-0 text-green" /> {state === 'sent' ? t('memories.thanks') : t('form.mailto')}
          </p>
        ) : (
          <form onSubmit={submit} className="mt-8 grid gap-6 sm:grid-cols-2">
            <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />
            <label className="block">
              <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-white/70">{t('form.name')}</span>
              <input required name="name" autoComplete="name" className={field} />
            </label>
            <label className="block">
              <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-white/70">{t('memories.batch')}</span>
              <input name="batch" placeholder={t('memories.batchHint')} className={field} />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-white/70">{t('memories.memory')}</span>
              <textarea required name="memory" rows={4} maxLength={800} className={`${field} resize-y`} />
            </label>
            <label className="block">
              <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-white/70">{t('form.email')}</span>
              <input name="email" type="email" autoComplete="email" className={field} />
            </label>
            <label className="block">
              <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-white/70">{t('memories.photo')}</span>
              <input name="photo_link" type="url" placeholder="https://" className={field} />
            </label>
            <div className="sm:col-span-2">
              <button type="submit" disabled={state === 'sending'} className="btn-primary !border-yellow !bg-yellow !text-navy hover:!bg-white disabled:opacity-60">
                <Send size={15} /> {state === 'sending' ? t('form.sending') : t('memories.send')}
              </button>
              {state === 'error' && <p role="alert" className="mt-4 text-[14px] text-coral">{t('form.error')}</p>}
              <p className="mt-4 text-[13px] text-white/60">{t('memories.note')}</p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
