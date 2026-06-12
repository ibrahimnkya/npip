import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: ["@tiips/db", "@tiips/types"],
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
