'use client';

import Link from 'next/link';
import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Bot, Mic, MicOff, RotateCcw, Send, Square, Volume2, VolumeX, X } from 'lucide-react';
import { useLang } from '@/components/i18n/LangProvider';
import { track } from '@/lib/track';

type Msg = { role: 'user' | 'assistant'; content: string; offline?: boolean };
type Contact = { phone: string; email: string; whatsapp?: string };

const STORE = 'gyanis-chat';

const copy = {
  en: {
    hello: 'Namaste! 🙏 I’m **Gyanis**, the Gyan Niketan School assistant. Ask me anything about admissions, fees, classes, timings, transport or school life — in English or Hindi.',
    placeholder: 'Ask me anything…',
    suggestions: ['Which class can my child join?', 'What are the fees?', 'Book a campus visit', 'School bus routes', 'School timings', 'Upcoming holidays'],
    online: 'AI answers',
    offline: 'Instant answers',
    listen: 'Listen',
    stopListen: 'Stop reading',
    speak: 'Speak your question',
    stopSpeak: 'Stop listening',
    send: 'Send',
    stop: 'Stop',
    clear: 'Start a new chat',
    close: 'Close chat',
    open: 'Chat with Gyanis AI',
    note: 'Gyanis can make mistakes. Please confirm important details with the school office.',
    busy: 'Many questions right now — please wait a minute and try again.',
  },
  hi: {
    hello: 'नमस्ते! 🙏 मैं **ज्ञानिस** हूँ, ज्ञान निकेतन स्कूल का सहायक। प्रवेश, फीस, कक्षाएँ, समय, बस या स्कूल जीवन के बारे में कुछ भी पूछें — हिंदी या अंग्रेज़ी में।',
    placeholder: 'कुछ भी पूछें…',
    suggestions: ['मेरा बच्चा किस कक्षा में प्रवेश ले सकता है?', 'फीस कितनी है?', 'स्कूल देखने आना है', 'स्कूल बस के रूट', 'स्कूल का समय', 'आने वाली छुट्टियाँ'],
    online: 'AI जवाब',
    offline: 'तुरंत जवाब',
    listen: 'सुनें',
    stopListen: 'पढ़ना बंद करें',
    speak: 'बोलकर पूछें',
    stopSpeak: 'सुनना बंद करें',
    send: 'भेजें',
    stop: 'रोकें',
    clear: 'नई बातचीत',
    close: 'चैट बंद करें',
    open: 'ज्ञानिस AI से बात करें',
    note: 'ज्ञानिस से गलती हो सकती है। ज़रूरी जानकारी स्कूल कार्यालय से पक्की कर लें।',
    busy: 'अभी बहुत सारे सवाल आ रहे हैं — एक मिनट बाद फिर कोशिश करें।',
  },
};

/** Keyword answers used when the AI is switched off or unreachable. Built from real site pages. */
function offlineReply(q: string, lang: 'en' | 'hi', c: Contact) {
  const s = q.toLowerCase();
  const hi = lang === 'hi' || /[ऀ-ॿ]/.test(q);
  const call = hi ? `अधिक जानकारी के लिए **${c.phone}** पर कॉल करें या **${c.email}** पर लिखें।` : `For anything else, call **${c.phone}** or email **${c.email}**.`;
  const topics: [RegExp, string, string, string][] = [
    [/admission|apply|enrol|प्रवेश|दाखिला|dakhila|class.*join|age/, '/admissions', 'Admissions: steps, documents and age rules', 'प्रवेश: प्रक्रिया, दस्तावेज़ और आयु नियम'],
    [/fee|cost|charges|फीस|शुल्क|kitna/, '/fees', 'Fees and the fee calculator', 'फीस और फीस कैलकुलेटर'],
    [/visit|tour|see the school|campus|देखने|मिलने/, '/visit', 'Book a campus visit', 'स्कूल देखने का समय बुक करें'],
    [/bus|transport|route|van|बस|वाहन/, '/fees#transport', 'School transport and bus routes', 'स्कूल बस और रूट'],
    [/timing|time|hours|open|समय|टाइम/, '/contact', 'School timings and contact details', 'स्कूल का समय और संपर्क'],
    [/holiday|vacation|calendar|exam|छुट्टी|परीक्षा|कैलेंडर/, '/calendar', 'Academic calendar: holidays and exams', 'शैक्षणिक कैलेंडर: छुट्टियाँ और परीक्षाएँ'],
    [/notice|circular|सूचना|नोटिस/, '/notices', 'Notice board', 'सूचना पट्ट'],
    [/hostel|boarding|छात्रावास|हॉस्टल/, '/hostel-life', 'Hostel life', 'छात्रावास जीवन'],
    [/result|topper|board|परिणाम|रिजल्ट/, '/results', 'Board results and toppers', 'बोर्ड परिणाम और टॉपर्स'],
    [/job|career|vacancy|teacher post|नौकरी|भर्ती/, '/careers', 'Careers at Gyan Niketan', 'ज्ञान निकेतन में नौकरी'],
    [/facilit|lab|library|sport|सुविधा|खेल/, '/facilities', 'Facilities', 'सुविधाएँ'],
  ];
  const hits = topics.filter(([re]) => re.test(s)).slice(0, 3);
  if (!hits.length) return (hi ? 'माफ़ कीजिए, मैं अभी इसका जवाब नहीं दे पा रहा। ' : 'Sorry, I can’t answer that right now. ') + call;
  const intro = hi ? 'यह जानकारी यहाँ मिलेगी:' : 'You’ll find this here:';
  return `${intro}\n${hits.map(([, href, en, h]) => `- [${hi ? h : en}](${href})`).join('\n')}\n\n${call}`;
}

/** Tiny, safe formatter: **bold**, [links](/path), "- " lists and paragraphs. No raw HTML. */
function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={`${key}b${i++}`} className="font-semibold">{m[1]}</strong>);
    else {
      const href = m[3];
      const cls = 'font-semibold text-blue underline decoration-blue/40 underline-offset-2 hover:decoration-blue';
      if (href.startsWith('/')) out.push(<Link key={`${key}l${i++}`} href={href} className={cls}>{m[2]}</Link>);
      else if (/^(https:|tel:|mailto:)/.test(href)) out.push(<a key={`${key}l${i++}`} href={href} target={href.startsWith('https:') ? '_blank' : undefined} rel="noopener noreferrer" className={cls}>{m[2]}</a>);
      else out.push(m[2]);
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function Rich({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  const flush = (k: number) => {
    if (list.length) blocks.push(<ul key={`u${k}`} className="my-1.5 list-disc space-y-1 pl-5">{list.map((l, j) => <li key={j}>{inline(l, `u${k}-${j}`)}</li>)}</ul>);
    list = [];
  };
  text.split('\n').forEach((raw, k) => {
    const line = raw.trimEnd();
    const item = line.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)$/);
    if (item) return void list.push(item[1]);
    flush(k);
    if (!line.trim()) return;
    const heading = line.match(/^#{1,4}\s+(.*)$/);
    blocks.push(<p key={`p${k}`} className={heading ? 'mt-2 font-semibold' : 'my-1'}>{inline(heading ? heading[1] : line, `p${k}`)}</p>);
  });
  flush(-1);
  return <>{blocks.map((b, i) => <Fragment key={i}>{b}</Fragment>)}</>;
}

const plain = (t: string) => t.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*#•]/g, '').replace(/^\s*-\s+/gm, '');

type Recognition = { lang: string; interimResults: boolean; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start: () => void; stop: () => void };

export default function ChatbotWidget({ aiEnabled = true, contact }: { aiEnabled?: boolean; contact: Contact }) {
  const { lang } = useLang();
  const c = copy[lang];
  const [open, setOpen] = useState(false);
  // The phone bottom bar (MobileDock) opens the chat with this event.
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener('gyanis:open', show);
    return () => window.removeEventListener('gyanis:open', show);
  }, []);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'ai' | 'offline'>(aiEnabled ? 'ai' : 'offline');
  // 'offline' = answers come straight from the website (free mode), not from an AI service.
  const [speaking, setSpeaking] = useState<number | null>(null);
  const [listening, setListening] = useState(false);
  const [canTalk, setCanTalk] = useState({ mic: false, voice: false });
  const scroller = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const abort = useRef<AbortController | null>(null);
  const rec = useRef<Recognition | null>(null);
  const restored = useRef(false);

  // Restore this tab's conversation, and detect voice support.
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const saved = JSON.parse(sessionStorage.getItem(STORE) || '[]');
        if (Array.isArray(saved)) setMsgs(saved.filter((m) => m && typeof m.content === 'string' && m.content));
      } catch {}
      restored.current = true;
      const w = window as unknown as Record<string, unknown>;
      setCanTalk({ mic: !!(w.SpeechRecognition || w.webkitSpeechRecognition), voice: 'speechSynthesis' in window });
    }, 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!restored.current) return; // don't overwrite the saved chat before it has been loaded
    try {
      sessionStorage.setItem(STORE, JSON.stringify(msgs.slice(-30)));
    } catch {}
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs]);

  const close = useCallback(() => {
    setOpen(false);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeaking(null);
    rec.current?.stop();
  }, []);

  useEffect(() => {
    if (!open) return;
    const id = setTimeout(() => field.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  const stopVoice = useCallback(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeaking(null);
  }, []);

  async function ask(text: string) {
    const q = text.trim().slice(0, 1500);
    if (!q || busy) return;
    stopVoice();
    setInput('');
    track('gyanis_question');
    const history: Msg[] = [...msgs, { role: 'user', content: q }];
    setMsgs([...history, { role: 'assistant', content: '' }]);
    setBusy(true);

    const answerOffline = (prefix = '') =>
      setMsgs([...history, { role: 'assistant', content: prefix + offlineReply(q, lang, contact), offline: true }]);

    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      const res = await fetch('/api/chat/', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        // Only send real exchanges (not offline fallbacks) and keep the request small.
        body: JSON.stringify({ lang, messages: history.filter((m) => !m.offline && m.content.trim()).slice(-16).map(({ role, content }) => ({ role, content })) }),
        signal: ctrl.signal,
      });
      if (res.status === 429) {
        setMsgs([...history, { role: 'assistant', content: c.busy, offline: true }]);
        return;
      }
      if (!res.ok || !res.body) {
        answerOffline();
        return;
      }
      setMode(res.headers.get('x-gyanis-mode') === 'local' ? 'offline' : 'ai');
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        const shown = acc.replace(/\s*\[\[error\]\]\s*$/, '');
        setMsgs([...history, { role: 'assistant', content: shown }]);
      }
      if (acc.includes('[[error]]')) {
        const partial = acc.replace(/\s*\[\[error\]\]\s*$/, '').trim();
        if (partial) setMsgs([...history, { role: 'assistant', content: partial }]);
        else answerOffline();
      }
    } catch (e) {
      if ((e as Error).name === 'AbortError') {
        setMsgs((m) => (m[m.length - 1]?.content ? m : m.slice(0, -1)));
      } else answerOffline();
    } finally {
      abort.current = null;
      setBusy(false);
    }
  }

  function toggleMic() {
    if (listening) return rec.current?.stop();
    const w = window as unknown as Record<string, new () => Recognition>;
    const R = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!R) return;
    const r = new R();
    r.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    r.interimResults = true;
    r.onresult = (e) => setInput(Array.from(e.results).map((x) => x[0].transcript).join(''));
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    rec.current = r;
    setListening(true);
    r.start();
  }

  function speak(i: number, text: string) {
    if (speaking === i) return stopVoice();
    stopVoice();
    const u = new SpeechSynthesisUtterance(plain(text));
    const hindi = /[ऀ-ॿ]/.test(text);
    u.lang = hindi ? 'hi-IN' : 'en-IN';
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').startsWith(hindi ? 'hi' : 'en-IN'));
    if (voice) u.voice = voice;
    u.rate = 0.95;
    u.onend = () => setSpeaking(null);
    u.onerror = () => setSpeaking(null);
    setSpeaking(i);
    window.speechSynthesis.speak(u);
  }

  function reset() {
    abort.current?.abort();
    stopVoice();
    setMsgs([]);
    field.current?.focus();
  }

  const empty = msgs.length === 0;

  return (
    <>
      <div id="chatLauncher">
        <button className="chat-fab" onClick={() => (open ? close() : setOpen(true))} aria-label={open ? c.close : c.open} aria-expanded={open} aria-controls="gyanis">
          {open ? <X size={24} aria-hidden /> : <Bot size={26} aria-hidden />}
          {!open && <span className="chat-fab-badge">AI</span>}
        </button>
        {!open && <div className="chat-fab-tooltip">{c.open}</div>}
      </div>

      <section
        id="gyanis"
        role="dialog"
        aria-label="Gyanis AI"
        hidden={!open}
        className="fixed bottom-[calc(72px+env(safe-area-inset-bottom))] right-3 z-[61] flex max-h-[min(640px,calc(100svh-150px))] sm:bottom-[96px] sm:max-h-[min(640px,calc(100svh-120px))] w-[calc(100vw-24px)] flex-col overflow-hidden rounded-[22px] bg-white text-ink shadow-[0_24px_70px_-20px_rgba(0,26,69,0.45)] ring-1 ring-navy/10 sm:right-7 sm:w-[400px]"
      >
        <header className="flex items-center gap-3 bg-navy px-5 py-4 text-white">
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-yellow text-navy">
            <Bot size={22} aria-hidden />
            <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-navy ${mode === 'ai' ? 'bg-green' : 'bg-white/60'}`} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[16px] font-semibold leading-tight">{lang === 'hi' ? 'ज्ञानिस AI' : 'Gyanis AI'}</p>
            <p className="truncate text-[12px] text-white/80">{mode === 'ai' ? c.online : c.offline}</p>
          </div>
          {!empty && (
            <button onClick={reset} aria-label={c.clear} title={c.clear} className="flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white">
              <RotateCcw size={17} />
            </button>
          )}
          <button onClick={close} aria-label={c.close} className="flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white">
            <X size={19} />
          </button>
        </header>

        <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-[#f5f7fb] px-4 py-5 text-[15px] leading-relaxed" aria-live="polite" data-lenis-prevent>
          <div className="max-w-[88%] rounded-[18px] rounded-tl-md bg-white px-4 py-3 shadow-sm">
            <Rich text={c.hello} />
          </div>

          {empty && (
            <div className="flex flex-wrap gap-2 pt-1">
              {c.suggestions.map((s) => (
                <button key={s} onClick={() => ask(s)} data-suggestion className="rounded-full border border-blue/25 bg-white px-3.5 py-2 text-[13px] font-medium text-blue transition hover:border-blue hover:bg-blue hover:text-white">
                  {s}
                </button>
              ))}
            </div>
          )}

          {msgs.map((m, i) =>
            m.role === 'user' ? (
              <div key={i} data-user-msg className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-[18px] rounded-tr-md bg-blue px-4 py-2.5 text-white">
                {m.content}
              </div>
            ) : (
              <div key={i} className="max-w-[92%]">
                <div className="rounded-[18px] rounded-tl-md bg-white px-4 py-3 shadow-sm">
                  {m.content ? (
                    <Rich text={m.content} />
                  ) : (
                    <span className="flex gap-1 py-1.5" aria-label="Gyanis is typing">
                      {[0, 1, 2].map((d) => (
                        <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-navy/40" style={{ animationDelay: `${d * 0.15}s` }} />
                      ))}
                    </span>
                  )}
                </div>
                {m.content && canTalk.voice && !(busy && i === msgs.length - 1) && (
                  <button onClick={() => speak(i, m.content)} className="mt-1 inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[12px] font-medium text-navy/70 transition hover:bg-navy/5 hover:text-navy">
                    {speaking === i ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    {speaking === i ? c.stopListen : c.listen}
                  </button>
                )}
              </div>
            ),
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="border-t border-navy/10 bg-white px-3 pb-2 pt-3"
        >
          <div className="flex items-end gap-2">
            <label htmlFor="gyanis-input" className="sr-only">{c.placeholder}</label>
            <textarea
              id="gyanis-input"
              ref={field}
              rows={1}
              value={input}
              maxLength={1500}
              placeholder={listening ? '…' : c.placeholder}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  ask(input);
                }
              }}
              className="max-h-32 min-h-[44px] flex-1 resize-none rounded-[14px] bg-[#f0f3f9] px-4 py-3 text-[15px] text-ink placeholder:text-ink/60 focus:outline-none focus:ring-2 focus:ring-blue"
            />
            {canTalk.mic && !busy && (
              <button type="button" onClick={toggleMic} aria-label={listening ? c.stopSpeak : c.speak} title={listening ? c.stopSpeak : c.speak} className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition ${listening ? 'animate-pulse bg-coral text-navy-deep' : 'bg-[#f0f3f9] text-navy hover:bg-navy/10'}`}>
                {listening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
            )}
            {busy && mode === 'ai' ? (
              <button type="button" onClick={() => abort.current?.abort()} aria-label={c.stop} title={c.stop} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy text-white">
                <Square size={15} fill="currentColor" />
              </button>
            ) : (
              <button type="submit" disabled={!input.trim() || busy} aria-label={c.send} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue text-white transition hover:bg-navy disabled:opacity-40">
                <Send size={17} />
              </button>
            )}
          </div>
          <p className="px-1 pt-2 text-center text-[12px] sm:text-[11px] leading-snug text-ink/70">{c.note}</p>
        </form>
      </section>
    </>
  );
}
