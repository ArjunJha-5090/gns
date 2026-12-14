/** Public site URL. Override with NEXT_PUBLIC_SITE_URL in production if the domain differs. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.gyanniketan.in').replace(/\/$/, '');
