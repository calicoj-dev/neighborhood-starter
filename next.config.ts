import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The SQL files are shown inside the app, so they must ship with the deployment.
  outputFileTracingIncludes: { "/**": ["./supabase/sql/**/*"] },
  // This project's folder, even with other projects nearby.
  outputFileTracingRoot: process.cwd(),
  // Largest upload from a form. Vercel accepts no more than 4.5 MB.
  experimental: { serverActions: { bodySizeLimit: "4.5mb" } },
};

export default nextConfig;
