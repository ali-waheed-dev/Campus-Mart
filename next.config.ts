import type { NextConfig } from "next";

const config: NextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] },
  async redirects() {
    return [
      { source: "/shop/:id", destination: "/products/:id", permanent: true },
      { source: "/old-help/:path*", destination: "/help/:path*", permanent: false },
    ];
  },
  async rewrites() {
    return [{ source: "/s/:slug", destination: "/vendors/:slug" }];
  },
};

export default config;