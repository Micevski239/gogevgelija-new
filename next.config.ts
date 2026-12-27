import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The repo root has its own package.json/lockfile; pin the app root so builds don't guess.
  turbopack: {
    root: path.join(__dirname),
  },
  images: {
    // Vercel bills every optimized variant: keep each one cached for a month and make fewer widths.
    minimumCacheTTL: 2678400,
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [96, 256, 384],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.gogevgelija.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
