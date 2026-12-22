import type { NextConfig } from "next";

const devOrigin = process.env.DEV_ORIGIN?.trim();

const nextConfig: NextConfig = {
  allowedDevOrigins: devOrigin ? [devOrigin] : undefined,
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
    ],
    // 75 is the default; CmsImage asks for 90.
    qualities: [75, 90],
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
