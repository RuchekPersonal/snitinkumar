import type { NextConfig } from "next";

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Native modules (image processing, password hashing) stay out of the server bundle.
  serverExternalPackages: ["sharp", "@node-rs/argon2"],
  // The Vercel address serves the same site; send shoppers and search engines to the real domain.
  // Admin and API stay put so a signed-in admin (and any unsent order draft) isn't lost.
  async redirects() {
    return [
      {
        source: "/:path((?!admin|api).*)",
        has: [{ type: "host", value: "snitinkumar.vercel.app" }],
        destination: "https://www.snitinkumar.in/:path",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
