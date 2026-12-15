'use client';

import { useEffect, useState } from 'react';
import { Bell, BellOff, BellRing } from 'lucide-react';
import { useLang } from '@/components/i18n/LangProvider';
import { track } from '@/lib/track';

const KEY = 'gns-alerts';

/** Asks the service worker to look for new notices (it shows the phone notification). */
async function check() {
  const reg = await navigator.serviceWorker?.ready;
  reg?.active?.postMessage('check-notices');
}

/** Mounted on every page: when alerts are on, checks for new notices on each visit. */
export default function NoticeWatcher() {
  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === 'on' && 'Notification' in window && Notification.permission === 'granted') void check();
    } catch {}
  }, []);
  return null;
}

type State = 'unsupported' | 'off' | 'on' | 'blocked' | 'busy';

function initial(): State {
  if (typeof window === 'undefined') return 'off';
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return 'unsupported';
  if (Notification.permission === 'denied') return 'blocked';
  try {
    return localStorage.getItem(KEY) === 'on' && Notification.permission === 'granted' ? 'on' : 'off';
  } catch {
    return 'off';
  }
}

/** "Notify me" button: turns on phone/desktop alerts for new notices. */
export function NotifyButton({ className = '' }: { className?: string }) {
  const { t } = useLang();
  const [state, setState] = useState<State>('off');
  useEffect(() => {
    const id = setTimeout(() => setState(initial()), 0);
    return () => clearTimeout(id);
  }, []);

  async function toggle() {
    if (state === 'on') {
      try {
        localStorage.removeItem(KEY);
      } catch {}
      setState('off');
      return;
    }
    setState('busy');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return setState(perm === 'denied' ? 'blocked' : 'off');
    try {
      localStorage.setItem(KEY, 'on');
    } catch {}
    const reg = await navigator.serviceWorker.ready;
    // Background checks where the browser allows it (installed app on Android/Chrome).
    try {
      const ps = (reg as ServiceWorkerRegistration & { periodicSync?: { register: (tag: string, o: { minInterval: number }) => Promise<void> } }).periodicSync;
      await ps?.register('check-notices', { minInterval: 6 * 60 * 60 * 1000 });
    } catch {}
    reg.active?.postMessage('seed-notices');
    reg.showNotification(t('alerts.onTitle'), { body: t('alerts.onBody'), icon: '/icon-192.png', tag: 'gns-alerts' });
    track('notice_alerts_on');
    setState('on');
  }

  if (state === 'unsupported') return null;
  const Icon = state === 'on' ? BellRing : state === 'blocked' ? BellOff : Bell;
  return (
    <div className={className}>
      <button type="button" onClick={toggle} disabled={state === 'busy' || state === 'blocked'} aria-pressed={state === 'on'} className="btn-outline disabled:opacity-60">
        <Icon size={16} /> {state === 'on' ? t('alerts.on') : t('alerts.turnOn')}
      </button>
      <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink">{state === 'blocked' ? t('alerts.blocked') : t('alerts.hint')}</p>
    </div>
  );
}
