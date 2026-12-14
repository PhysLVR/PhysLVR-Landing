/** @type {import('next').NextConfig} */

// EXPORT=1 (used by scripts/run-export.mjs) enables the static export.
// Dev runs without it so the local Studio API can stay dynamic.
const isExport = process.env.EXPORT === "1";

const nextConfig = {
  ...(isExport ? { output: "export" } : {}),
  trailingSlash: true,
  images: { unoptimized: true },
  // No readable source maps in the shipped bundle.
  productionBrowserSourceMaps: false,
  devIndicators: false,
};

export default nextConfig;
