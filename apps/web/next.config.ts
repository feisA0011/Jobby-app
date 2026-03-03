import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Transpile monorepo packages
  transpilePackages: ["@ajcc/ui", "@ajcc/core"],
  experimental: {
    // Enable React Server Components optimizations
    serverComponentsExternalPackages: ["better-sqlite3"],
  },
};

export default nextConfig;
