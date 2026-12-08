import type { NextConfig } from "next";

// Cache Components is off: every page here is private to one signed-in
// user, so there is nothing to prerender or share. See docs/decisions.md.
const nextConfig: NextConfig = {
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
