'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { useLang } from '@/components/i18n/LangProvider';
import { settings } from '@/lib/content';

type Variant = 'admission' | 'contact' | 'careers';

const field =
  'w-full border-0 border-b-2 border-navy/20 bg-transparent px-0 py-3 text-[16px] text-navy outline-none transition-colors placeholder:text-ink/50 focus:border-blue';

/**
 * Sends through Web3Forms when an access key is set in content/settings.json
 * (editable in /admin). Without a key it falls back to the visitor's email app.
 */
export default function EnquiryForm({ variant = 'contact', classes = [] }: { variant?: Variant; classes?: string[] }) {
  const { t } = useLang();
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const key = settings.forms?.web3formsKey?.trim();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    if (data.botcheck) return;
    const subject = variant === 'admission' ? 'Admission enquiry' : variant === 'careers' ? `Job application – ${data.position || 'General'}` : 'Website enquiry';

    if (!key) {
      const body = Object.entries(data)
        .filter(([k, v]) => v && k !== 'botcheck')
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n');
      window.location.href = `mailto:${settings.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setState('sent');
      return;
    }

    setState('sending');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: key, subject: `${subject} — ${settings.name}`, from_name: settings.name, ...data }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success !== false) {
        setState('sent');
        form.reset();
      } else setState('error');
    } catch {
      setState('error');
    }
  }

  if (state === 'sent') {
    return (
      <div role="status" className="flex items-start gap-4 bg-green/10 p-8 text-navy">
        <CheckCircle2 className="mt-1 shrink-0 text-green" />
        <p className="text-[16px] leading-relaxed">{key ? t('form.sent') : t('form.mailto')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 sm:grid-cols-2">
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />
      {variant === 'admission' ? (
        <>
          <label className="block">
            <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">{t('form.parent')}</span>
            <input required name="parent" autoComplete="name" className={field} />
          </label>
          <label className="block">
            <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">{t('form.child')}</span>
            <input required name="child" className={field} />
          </label>
          <label className="block">
            <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">{t('form.class')}</span>
            <select required name="class" className={field} defaultValue="">
              <option value="" disabled>—</option>
              {classes.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </>
      ) : (
        <label className="block">
          <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">{t('form.name')}</span>
          <input required name="name" autoComplete="name" className={field} />
        </label>
      )}
      {variant === 'careers' && (
        <label className="block">
          <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">Position applied for</span>
          <input required name="position" className={field} />
        </label>
      )}
      <label className="block">
        <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">{t('form.phone')}</span>
        <input required name="phone" type="tel" autoComplete="tel" pattern="[0-9+\-\s]{8,}" className={field} />
      </label>
      <label className={`block ${variant === 'contact' ? '' : 'sm:col-span-2'}`}>
        <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">{t('form.email')}</span>
        <input name="email" type="email" autoComplete="email" className={field} />
      </label>
      <label className="block sm:col-span-2">
        <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">
          {variant === 'careers' ? 'Experience, qualifications and a link to your CV' : t('form.message')}
        </span>
        <textarea name="message" rows={4} className={`${field} resize-y`} />
      </label>
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === 'sending'} className="btn-primary disabled:opacity-60">
          <Send size={15} /> {state === 'sending' ? t('form.sending') : t('form.send')}
        </button>
        {state === 'error' && (
          <p role="alert" className="mt-4 text-[14px] text-coral">
            {t('form.error')} {settings.phone}
          </p>
        )}
      </div>
    </form>
  );
}
