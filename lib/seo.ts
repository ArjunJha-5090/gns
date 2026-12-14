import type { Metadata } from 'next';

const SITE = 'Gyan Niketan School, Patna';
export const OG_IMAGE = { url: '/og-image.jpg', width: 1200, height: 630, alt: 'Gyan Niketan School, Patna — CBSE school since 1986' };

/** Plain text of at most ~160 characters, cut at a word, for meta descriptions. */
export function clip(text: string | undefined, max = 160) {
  const s = (text ?? '').replace(/[#*_`>\[\]]/g, '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  return s.slice(0, s.lastIndexOf(' ', max - 1)).replace(/[,;:—–-]$/, '') + '…';
}

/**
 * Page metadata with a canonical URL, its own social preview (title, description, URL, image)
 * and a matching Twitter/X card. `path` is the page's URL path, e.g. '/fees'.
 */
export function seo({
  title,
  description,
  path,
  image,
  type = 'website',
  publishedTime,
}: {
  title: string;
  description?: string;
  path: string;
  image?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
}): Metadata {
  const url = path === '/' ? '/' : `/${path.replace(/^\/|\/$/g, '')}/`;
  const desc = clip(description);
  const images = image ? [{ url: image, alt: title }] : [OG_IMAGE];
  return {
    title,
    description: desc,
    alternates: { canonical: url },
    openGraph: {
      type,
      siteName: SITE,
      locale: 'en_IN',
      url,
      title,
      description: desc,
      images,
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
    },
    twitter: { card: 'summary_large_image', title, description: desc, images: images.map((i) => i.url) },
  };
}
