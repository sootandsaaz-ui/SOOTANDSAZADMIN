/** @type {import('next').NextConfig} */
const BACKEND = (process.env.BACKEND_URL ?? "http://localhost:4000").replace(/\/$/, "");
const FRONTEND = (process.env.FRONTEND_URL ?? "http://localhost:3000").replace(/\/$/, "");

const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [{ source: "/fonts/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
  async redirects() {
    return [{ source: "/", destination: "/admin", permanent: false }];
  },
  async rewrites() {
    return [
      // Admin API calls (and uploaded photos/videos) go to the backend. Cookies pass through.
      { source: "/api/:path*", destination: `${BACKEND}/api/:path*` },
      // Photos and videos that ship with the shop (hero video, product photos in /images) are
      // served by the shop, so previews in the admin load them from there.
      { source: "/images/:path*", destination: `${FRONTEND}/images/:path*` },
      { source: "/videos/:path*", destination: `${FRONTEND}/videos/:path*` },
    ];
  },
};

export default nextConfig;
