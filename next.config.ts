import type { NextConfig } from "next";
import { dirname } from "path";
import { fileURLToPath } from "url";

const projectDir = dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  experimental: {
    workerThreads: true,
  },
  turbopack: {
    root: projectDir,
  },
};

export default nextConfig;
