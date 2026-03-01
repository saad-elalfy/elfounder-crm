import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // ESLint runs in CI/editor; skip during Vercel production builds
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
