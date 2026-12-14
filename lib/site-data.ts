import { settings, events as allEvents, type SchoolEvent } from '@/lib/content';

export type { SchoolEvent };

/** Events for the homepage and /news-events (edited in /admin → News & Events). */
export const events: SchoolEvent[] = allEvents;

/** Contact details and links (edited in /admin → Site settings). */
export const school = {
  name: settings.name,
  phone: settings.phone,
  phoneHref: `tel:${settings.phone.replace(/[^\d+]/g, '')}`,
  phoneAlt: settings.phoneAlt,
  email: settings.email,
  address: settings.address,
  mapUrl: settings.mapUrl,
  erpUrl: settings.erpUrl,
  feesUrl: settings.feesUrl,
  social: settings.social,
};

export { siteUrl } from '@/lib/site-url';
