'use client';

import { useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';
import BrandIcon from '@/components/BrandIcon';

/** WhatsApp / Facebook / copy-link, plus the phone's own share sheet where available. */
export default function ShareButtons({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const url = () => (typeof window === 'undefined' ? path : window.location.origin + path);
  const btn = 'inline-flex items-center gap-2 rounded-full border-2 border-navy/15 px-4 py-2 text-[13px] font-semibold text-navy transition hover:border-navy';
  return (
    <div className="mt-16 flex flex-wrap items-center gap-3 border-t border-navy/10 pt-8">
      <span className="mr-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">Share</span>
      <button type="button" className={btn} onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`${title} ${url()}`)}`, '_blank', 'noopener')}>
        <BrandIcon name="whatsapp" /> WhatsApp
      </button>
      <button type="button" className={btn} onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url())}`, '_blank', 'noopener')}>
        <BrandIcon name="facebook-f" /> Facebook
      </button>
      <button
        type="button"
        className={btn}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url());
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {}
        }}
      >
        {copied ? <Check size={14} /> : <Link2 size={14} />} {copied ? 'Copied' : 'Copy link'}
      </button>
      <button
        type="button"
        className={`${btn} sm:hidden`}
        onClick={() => {
          if (navigator.share) navigator.share({ title, url: url() }).catch(() => {});
        }}
      >
        <Share2 size={14} /> More
      </button>
    </div>
  );
}
