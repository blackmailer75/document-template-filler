import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['pdf-parse', 'docxtemplater', 'pizzip'],
  turbopack: {},
};

export default nextConfig;
