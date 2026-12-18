import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Za Docker: build sadrži samostalni server (.next/standalone), vidi Dockerfile.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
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
