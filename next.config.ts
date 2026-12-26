import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages.
 * BASE_PATH is empty for a <user>.github.io repo and "/<repo>" for a project repo;
 * the deploy workflow sets it for you.
 */
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
