import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The MCP route must stay a Node serverless function, not an edge one:
  // the MCP SDK needs Node APIs and the in-memory store below.
  experimental: {},
};

export default nextConfig;
