import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['10.10.61.52', 'localhost'],
  devIndicators: {
    appIsrStatus: false,
    buildActivity: false,
  },
} as any;

export default nextConfig;
