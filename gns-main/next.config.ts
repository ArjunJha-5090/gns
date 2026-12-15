import type { NextConfig } from "next";

/**
 * The PanelKit admin (built with VITE_BASE_PATH=gyanadmin) is hosted on Firebase Hosting and
 * shown here at /gyanadmin, so editors stay on the school's own address.
 */
const ADMIN_ORIGIN = (process.env.PANELKIT_DASHBOARD_ORIGIN ?? "https://gnsp-bc1d4.web.app").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  async redirects() {
    // The old built-in /admin editor is retired: content is edited in PanelKit at /gyanadmin.
    return [
      // The Vercel address serves the same pages as the real domain; send people and search engines to the domain.
      {
        source: "/:path*",
        has: [{ type: "host", value: "gns-iota.vercel.app" }],
        destination: "https://www.gyanniketan.in/:path*",
        permanent: true,
      },
      { source: "/admin", destination: "/gyanadmin/", permanent: false },
      { source: "/admin/:path*", destination: "/gyanadmin/", permanent: false },
    ];
  },
  async rewrites() {
    return [
      // trailingSlash is on: page URLs end in "/", file URLs (assets/x.js) don't.
      { source: "/gyanadmin/", destination: `${ADMIN_ORIGIN}/` },
      { source: "/gyanadmin/:path*/", destination: `${ADMIN_ORIGIN}/:path*` },
      { source: "/gyanadmin/:path*", destination: `${ADMIN_ORIGIN}/:path*` },
    ];
  },
  async headers() {
    // Keep the admin out of search engines (it is deliberately not listed in robots.txt).
    return [{ source: "/gyanadmin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
  // Pages are still pre-rendered as static HTML at build time. Running as a normal Next.js app
  // (instead of a pure static export) lets the site have one live endpoint: /api/chat for Gyanis AI.
  images: {
    // Photos are already WebP. Phones get smaller copies made at build time (scripts/mobile-images.mjs).
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
  },
  compress: true,
  trailingSlash: true,
};

export default nextConfig;
