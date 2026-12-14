import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: ["@tiips/db", "@tiips/types"],
  experimental: {
    // Load only the icons and chart parts that are imported. Without this the
    // dev server compiles all ~6,000 Hugeicons on every route.
    optimizePackageImports: ["@hugeicons/core-free-icons", "@hugeicons/react", "recharts"],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
