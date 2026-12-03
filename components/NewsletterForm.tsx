'use client';

import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import settings from '@/content/settings.json';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    const key = settings.forms?.web3formsKey?.trim();
    if (key) {
      // Web3Forms (key set in /admin → Settings) — no server needed
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: key, subject: 'Newsletter subscription', email }),
      }).catch(() => {});
    } else {
      window.location.href = `mailto:${settings.email}?subject=Newsletter%20Subscription&body=Please%20subscribe%20me%20to%20the%20Gyan%20Niketan%20newsletter.%0A%0AEmail%3A%20${encodeURIComponent(email)}`;
    }
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="mb-8 flex items-center gap-3 rounded-full border border-gold/40 bg-yellow/10 px-5 py-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold text-navy">
          <Check size={14} strokeWidth={3} />
        </span>
        <p className="text-sm font-semibold text-gold">Thank you for subscribing!</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mb-2" noValidate>
      <label htmlFor="newsletter-email" className="sr-only">Email address</label>
      <div className="flex items-center rounded-full border border-white/15 bg-white/5 p-1 transition-colors focus-within:border-yellow">
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          autoComplete="email"
          className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-sm text-white outline-none placeholder:text-white/50"
        />
        <button
          type="submit"
          aria-label="Subscribe"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-yellow text-navy transition-colors hover:bg-white"
        >
          <ArrowRight size={16} />
        </button>
      </div>
    </form>
  );
}
