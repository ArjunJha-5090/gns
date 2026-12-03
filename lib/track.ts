import { track as vercelTrack } from '@vercel/analytics';

/**
 * Records a conversion (enquiry sent, visit booked…) in Vercel Web Analytics.
 * Cookieless and anonymous; silently does nothing where analytics is off.
 */
export function track(name: string, props?: Record<string, string>) {
  try {
    vercelTrack(name, props);
  } catch {}
}
