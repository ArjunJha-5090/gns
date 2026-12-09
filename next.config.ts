import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages are still pre-rendered as static HTML at build time. Running as a normal Next.js app
  // (instead of a pure static export) lets the site have one live endpoint: /api/chat for Gyanis AI.
  images: {
    unoptimized: true, // photos are already resized to WebP when uploaded through /admin
    // Photos uploaded through /admin when Vercel Blob is connected.
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com' }],
  },
  // The admin content API falls back to these files for anything not yet saved in the database.
  outputFileTracingIncludes: {
    '/api/admin/store': ['./content/**/*'],
  },
  compress: true,
  trailingSlash: true,
};

export default nextConfig;
