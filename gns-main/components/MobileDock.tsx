'use client';

import { Bot, PenSquare, Phone } from 'lucide-react';
import BrandIcon from '@/components/BrandIcon';
import { T } from '@/components/i18n/LangProvider';
import { applyLink } from '@/lib/apply';

/**
 * Phones only: a bottom bar with the four things parents reach for most.
 * "Ask AI" opens the Gyanis chat (ChatbotWidget listens for the `gyanis:open` event);
 * on phones this bar replaces the floating chat button.
 */
export default function MobileDock({ phoneHref, whatsapp }: { phoneHref: string; whatsapp?: string }) {
  const item =
    'flex min-h-[58px] flex-1 flex-col items-center justify-center gap-1 text-[12px] font-semibold leading-none text-navy active:bg-mist';
  return (
    <nav
      aria-label="Quick contact"
      className="mobile-dock fixed inset-x-0 bottom-0 z-[46] border-t border-navy/10 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-12px_rgba(0,26,69,0.25)] backdrop-blur sm:hidden"
    >
      <div className="flex items-stretch">
        <a href={phoneHref} className={item}>
          <Phone size={20} strokeWidth={2} aria-hidden className="text-blue" />
          <T k="dock.call" />
        </a>
        {whatsapp && (
          <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className={item}>
            <BrandIcon name="whatsapp" className="h-5 w-5 text-[#1fa855]" />
            <T k="dock.whatsapp" />
          </a>
        )}
        <a {...applyLink} className={`${item} relative`}>
          <span className="-mt-0.5 flex h-7 w-12 items-center justify-center rounded-full bg-yellow adm-pulse">
            <PenSquare size={16} strokeWidth={2.2} aria-hidden />
          </span>
          <T k="tab.apply" />
        </a>
        <button type="button" onClick={() => window.dispatchEvent(new Event('gyanis:open'))} className={item}>
          <span className="relative">
            <Bot size={21} strokeWidth={2} aria-hidden className="text-blue" />
            <span className="absolute -right-2.5 -top-1.5 h-2 w-2 rounded-full bg-green ring-2 ring-white" />
          </span>
          <T k="dock.ask" />
        </button>
      </div>
    </nav>
  );
}
