import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {},
  // Disable HMR WebSocket to prevent hydration failures
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      };
    }
    return config;
  },
};

export default nextConfig;
