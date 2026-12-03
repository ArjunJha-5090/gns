import type { MetadataRoute } from 'next';
export const dynamic = 'force-static';

import { siteUrl } from '@/lib/site-data';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/admin/' },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
