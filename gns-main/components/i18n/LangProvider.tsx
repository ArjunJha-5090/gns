'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { dictionaries, type Key, type Lang } from '@/lib/i18n';

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string };
const LangContext = createContext<Ctx>({ lang: 'en', setLang: () => {}, t: (k) => dictionaries.en[k] });

const KEY = 'gns-lang';

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {}
    if (saved === 'hi') {
      const t = setTimeout(() => setLangState('hi'), 0);
      return () => clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {}
  }, []);

  const t = useCallback((k: Key) => dictionaries[lang][k] ?? dictionaries.en[k], [lang]);

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** Translated UI string; usable inside server components. */
export function T({ k }: { k: Key }) {
  const { t } = useLang();
  return <>{t(k)}</>;
}

export function LangToggle({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useLang();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
      aria-label={t('lang.label')}
      className={className}
    >
      {t('lang.switch')}
    </button>
  );
}

/** Picks the Hindi text when Hindi is on and a translation exists. */
export function usePick() {
  const { lang } = useLang();
  return useCallback((en: string, hi?: string) => (lang === 'hi' && hi?.trim() ? hi : en), [lang]);
}

/** Inline bilingual text from content: <L en="…" hi="…" />. */
export function L({ en, hi }: { en: string; hi?: string }) {
  const pick = usePick();
  return <>{pick(en, hi)}</>;
}

/** Swaps whole rendered trees by language (e.g. a page with a Hindi version). */
export function LangSwitch({ en, hi }: { en: ReactNode; hi?: ReactNode }) {
  const { lang } = useLang();
  return <>{lang === 'hi' && hi ? hi : en}</>;
}
