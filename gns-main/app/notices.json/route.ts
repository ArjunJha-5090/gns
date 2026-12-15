export const dynamic = 'force-static';

import { notices } from '@/lib/content';

/** Static feed read by the "Notify me" alerts (browser + service worker). */
export function GET() {
  return Response.json(
    notices.map((n) => ({ id: n.id, title: n.title, body: n.body.slice(0, 140), date: n.date, publishOn: n.publishOn || '', expiresOn: n.expiresOn || '' })),
  );
}
