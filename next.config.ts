import type { NextConfig } from "next";

// Static export for GitHub Pages (jerome-stephenson.github.io).
// Cache Components and Partial Prefetching are not supported with
// `output: "export"`, so they stay off. See
// node_modules/next/dist/docs/app/guides/static-exports.md
const nextConfig: NextConfig = {
  output: "export",
  // GitHub Pages serves /work/ as /work/index.html; trailing slashes avoid 404s.
  trailingSlash: true,
  // The default image loader needs a server; Pages has none.
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
