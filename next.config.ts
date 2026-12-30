import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The CSV is read while the site is running, so it must be shipped with the
  // server code. Without this, Vercel could leave the file out.
  outputFileTracingIncludes: {
    "/*": ["./data/companies.csv"],
  },
  // Lets Tailwind CSS work with Turbopack, the tool Next.js builds with.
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
