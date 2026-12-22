import type { NextConfig } from "next";

const devOrigin = process.env.DEV_ORIGIN?.trim();

const nextConfig: NextConfig = {
  ...(devOrigin ? { allowedDevOrigins: [devOrigin] } : {}),
  cacheComponents: true,
  // Links keep prefetching whole pages; adopting this needs fallback UI on the
  // project page first.
  partialPrefetching: false,
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
    ],
    // Allowed image quality levels (75 default, 90 for screenshots/UI)
    qualities: [75, 90],
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
