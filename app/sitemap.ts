import { MetadataRoute } from 'next';
export const dynamic = 'force-static';

import { siteUrl } from '@/lib/site-data';
import { pageSlugs } from '@/lib/pages';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl;
  const pages = [
    '/', '/admissions', '/alumni', '/contact', '/news-events', '/calendar', '/gallery',
    '/notices', '/results', '/fees', '/faq', '/campus-tour', '/a-day-at-gyan-niketan',
    ...pageSlugs().map((s) => `/${s}`),
  ];

  return pages.map(page => ({
    url: `${base}${page === '/' ? '/' : `${page}/`}`,
    lastModified: new Date().toISOString(),
    changeFrequency: 'weekly' as const,
    priority: page === '/' ? 1 : 0.8,
  }));
}
