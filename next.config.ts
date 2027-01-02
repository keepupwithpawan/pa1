import type { NextConfig } from "next";

const privatePage = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
];

const nextConfig: NextConfig = {
  images: { qualities: [70, 75, 82] },
  headers: async () => [
    { source: "/life/:path*", headers: privatePage },
    { source: "/admin/:path*", headers: privatePage },
  ],
};

export default nextConfig;
