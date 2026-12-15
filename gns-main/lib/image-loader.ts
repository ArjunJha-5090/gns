'use client';

// Serves the phone-sized copies made by scripts/mobile-images.mjs. Only local .webp photos have
// copies; anything else (logos, PNGs, remote URLs) is served as-is.
export default function imageLoader({ src, width }: { src: string; width: number }) {
  if (!src.startsWith('/') || src.startsWith('//') || !/\.webp$/i.test(src) || /^\/(icons|docs|admin)\//.test(src)) {
    return src;
  }
  if (width <= 640) return src.replace(/\.webp$/i, '.s.webp');
  if (width <= 1080) return src.replace(/\.webp$/i, '.m.webp');
  return src;
}
