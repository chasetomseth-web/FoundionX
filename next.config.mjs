import { imageHosts } from './image-hosts.config.mjs';
import * as path from 'path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  productionBrowserSourceMaps: false,
  distDir: process.env.DIST_DIR || '.next',

  typescript: {
    ignoreBuildErrors: true,
  },

  eslint: {
    ignoreDuringBuilds: true,
  },

  images: {
    remotePatterns: imageHosts,
    minimumCacheTTL: 60,
  },

  // pg and @prisma/client are in Next.js's default serverExternalPackages list
  // .prisma/client is needed for OpenNext patching
  serverExternalPackages: [
    '@prisma/client',
    '.prisma/client',
    '@prisma/adapter-pg',
    'pg',
    'pg-connection-string',
  ],

  // Include pg-cloudflare files for Cloudflare Workers compatibility
  outputFileTracingIncludes: {
    '**/*': [
      './node_modules/pg-cloudflare/dist/**',
      './node_modules/pg-cloudflare/esm/**',
    ],
  },

  // NOTE: OpenNext Cloudflare uses esbuild (not webpack) for server bundling.
  // Webpack externals for Node builtins (dns, net, tls, fs) are handled at
  // Workers runtime via the nodejs_compat flag in wrangler.jsonc.
  // pg's Cloudflare Workers support is handled by pg-cloudflare's CloudflareSocket
  // via pg/lib/stream.js's isCloudflareRuntime() detection.
  // Do NOT add webpack externals here — they target the wrong bundler.
};
export default nextConfig;