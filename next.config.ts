import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  allowedDevOrigins: ["*.space-z.ai"],
  devIndicators: false,
  async rewrites() {
    return [
      // /liquid → the standalone liquid-logo demo page (public/liquid/index.html)
      { source: "/liquid", destination: "/liquid/index.html" },
    ];
  },
};

export default nextConfig;
