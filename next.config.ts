import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages are still pre-rendered as static HTML at build time. Running as a normal Next.js app
  // (instead of a pure static export) lets the site have one live endpoint: /api/chat for Gyanis AI.
  images: {
    unoptimized: true, // photos are already resized to WebP when uploaded through /admin
  },
  compress: true,
  trailingSlash: true,
};

export default nextConfig;
