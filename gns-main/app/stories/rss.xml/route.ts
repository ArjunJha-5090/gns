export const dynamic = 'force-static';

import { allStories } from '@/lib/stories';
import { siteUrl } from '@/lib/site-data';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** RSS feed of GNS Stories (static file at build time). */
export function GET() {
  const items = allStories()
    .map((s) => {
      const url = `${siteUrl}/stories/${s.slug}/`;
      return `<item><title>${esc(s.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(s.date + 'T09:00:00+05:30').toUTCString()}</pubDate><description>${esc(s.excerpt)}</description></item>`;
    })
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>GNS Stories — Gyan Niketan School, Patna</title><link>${siteUrl}/stories/</link><description>Stories from Gyan Niketan School, Patna</description>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
