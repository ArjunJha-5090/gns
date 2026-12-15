import type { MetadataRoute } from 'next';
import { settings } from '@/lib/content';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: settings.name,
    short_name: 'Gyan Niketan',
    description: `${settings.name}, Patna — ${settings.tagline}`,
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#002763',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
