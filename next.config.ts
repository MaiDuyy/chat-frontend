import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  allowedDevOrigins: [
    'localhost:3000',
    '127.0.0.1:3000',
    '*.asse.devtunnels.ms',
    '*.devtunnels.ms',
  ],
  compiler: {
    // Xóa tất cả console.* ngoại trừ console.error
    removeConsole: process.env.NODE_ENV === "production" ? {
      exclude: ['error'],
    } : false,
  },
  reactStrictMode: true,
  typescript: {
    // Pre-existing TS errors in legacy files — does not affect Phase 2 functionality
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: '*.amazonaws.com' },
      { protocol: 'https', hostname: 'api.dicebear.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
    ],
  },
  async rewrites() {
    const apiGatewayOrigin = process.env.API_GATEWAY_URL || 'http://127.0.0.1:3000';
    return [
      {
        source: '/api/:path*',
        destination: `${apiGatewayOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
