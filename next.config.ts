import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Local `next dev` only: exposes Cloudflare bindings (R2/DO) during
// development. Guarded so Vercel/production builds are unaffected.
if (process.env.NODE_ENV === "development") {
  initOpenNextCloudflareForDev();
}

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_CLERK_JS_VERSION: "6.31.1",
    NEXT_PUBLIC_CLERK_UI_VERSION: "1.32.3",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.google.com",
        pathname: "/s2/favicons",
      },
      {
        protocol: "https",
        hostname: "*.gstatic.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "t*.gstatic.com",
        pathname: "/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      {
        // Dataset JSON only changes on deploy (daily sync commit), so let
        // browsers/CDNs cache it hard instead of re-pulling MBs from origin.
        source: "/data/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/company/:slug*",
        headers: [
          { key: "Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/companies",
        headers: [
          { key: "Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/patterns/:slug*",
        headers: [
          { key: "Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/sql/:slug*",
        headers: [
          { key: "Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
};

export default nextConfig;
