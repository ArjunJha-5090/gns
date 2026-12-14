import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages are still pre-rendered as static HTML at build time. Running as a normal Next.js app
  // (instead of a pure static export) lets the site have one live endpoint: /api/chat for Gyanis AI.
  images: {
    // Photos are already WebP. Phones get smaller copies made at build time (scripts/mobile-images.mjs).
    loader: 'custom',
    loaderFile: './lib/image-loader.ts',
  },
  compress: true,
  trailingSlash: true,
};

export default nextConfig;
