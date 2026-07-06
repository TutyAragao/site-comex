import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Packages internos são publicados como fonte TypeScript e compilados pelo Next
  transpilePackages: ['@wca/ui', '@wca/hooks'],
  poweredByHeader: false,
};

export default nextConfig;
