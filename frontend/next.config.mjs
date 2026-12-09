/** @type {import('next').NextConfig} */

// Allow next/image to optimize images served by the Render API (media files).
const remotePatterns = [
  { protocol: "http", hostname: "localhost", port: "8001" },
  { protocol: "http", hostname: "127.0.0.1", port: "8001" },
];

for (const value of [process.env.NEXT_PUBLIC_API_URL, process.env.NEXT_PUBLIC_MEDIA_BASE]) {
  if (!value) continue;
  try {
    const url = new URL(value);
    remotePatterns.push({
      protocol: url.protocol.replace(":", ""),
      hostname: url.hostname,
      ...(url.port ? { port: url.port } : {}),
    });
  } catch {
    // ignore malformed values; build will still succeed
  }
}

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    // Vercel's image CDN resizes + serves AVIF/WebP (big win for the 2MB+ PNG/JPG assets).
    // Set NEXT_IMAGE_UNOPTIMIZED=true for the self-hosted Docker build if desired.
    unoptimized: process.env.NEXT_IMAGE_UNOPTIMIZED === "true",
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns,
  },
  async headers() {
    return [
      {
        source: "/assets/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
