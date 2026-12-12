import type { NextConfig } from "next";

// Image optimisation is off because its native library does not run on Termux.
const nextConfig: NextConfig = { images: { unoptimized: true } };

export default nextConfig;
