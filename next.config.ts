import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // The current GoDaddy site's image CDN. Photos are served from here until
    // they are pulled into /public/images (see README, "Photography").
    remotePatterns: [{ protocol: "https", hostname: "img1.wsimg.com" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
