/** @type {import('next').NextConfig} */
const mediaBase = new URL(
  process.env.NEXT_PUBLIC_MEDIA_BASE || "http://localhost:8001"
);

const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: mediaBase.protocol.slice(0, -1),
        hostname: mediaBase.hostname,
        ...(mediaBase.port ? { port: mediaBase.port } : {}),
        pathname: "/media/**",
      },
    ],
  },
};

export default nextConfig;
