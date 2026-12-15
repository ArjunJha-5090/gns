import type { MetadataRoute } from 'next';
export const dynamic = 'force-static';

import { siteUrl } from '@/lib/site-url';
import { pageSlugs } from '@/lib/pages';
import { allStories } from '@/lib/stories';

// How important each page is relative to the others on this site (0–1), and how often it changes.
const RANK: Record<string, [number, MetadataRoute.Sitemap[number]['changeFrequency']]> = {
  '/': [1, 'weekly'],
  '/admissions': [0.95, 'weekly'],
  '/fees': [0.9, 'monthly'],
  '/contact': [0.9, 'yearly'],
  '/about': [0.85, 'yearly'],
  '/academics': [0.85, 'yearly'],
  '/facilities': [0.8, 'yearly'],
  '/mandatory-disclosure': [0.8, 'monthly'],
  '/notices': [0.8, 'daily'],
  '/news-events': [0.8, 'weekly'],
  '/calendar': [0.75, 'monthly'],
  '/visit': [0.75, 'monthly'],
  '/results': [0.75, 'yearly'],
  '/hostel-life': [0.7, 'yearly'],
  '/gallery': [0.7, 'monthly'],
  '/stories': [0.7, 'weekly'],
  '/faq': [0.7, 'monthly'],
  '/privacy-policy': [0.2, 'yearly'],
  '/terms': [0.2, 'yearly'],
};

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date().toISOString();
  const url = (p: string) => `${siteUrl}${p === '/' ? '/' : `${p}/`}`;
  const pages = [
    '/', '/admissions', '/fees', '/contact', '/notices', '/news-events', '/calendar', '/visit', '/results',
    '/gallery', '/stories', '/faq', '/campus-tour', '/a-day-at-gyan-niketan', '/alumni', '/40-years',
    ...pageSlugs().map((s) => `/${s}`),
  ];
  return [
    ...pages.map((p) => {
      const [priority, changeFrequency] = RANK[p] ?? [0.6, 'monthly'];
      return { url: url(p), lastModified: now, changeFrequency, priority };
    }),
    ...allStories().map((s) => ({
      url: url(`/stories/${s.slug}`),
      lastModified: s.date ? new Date(s.date).toISOString() : now,
      changeFrequency: 'yearly' as const,
      priority: 0.6,
      ...(s.cover ? { images: [`${siteUrl}${s.cover}`] } : {}),
    })),
  ];
}
