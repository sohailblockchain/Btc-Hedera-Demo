import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@hiero-ledger/sdk"],
  allowedDevOrigins: ["192.168.100.17"],
};

export default nextConfig;
