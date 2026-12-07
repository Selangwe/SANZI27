import type { NextConfig } from "next";

/**
 * Served over HTTPS end to end: Vercel terminates TLS and 308-redirects http
 * and the bare apex to https://www.sanzi27.uk. HSTS below closes the gap that
 * leaves — the very first request of a visit, which a redirect cannot protect
 * — by telling the browser never to try http for this host again.
 *
 * `preload` is included so the domain is eligible for the browser preload list
 * at hstspreload.org. Submitting is optional and hard to undo; the header is
 * correct either way.
 */
const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // Guests' names and replies pass through this site: keep it out of frames so
  // it cannot be wrapped and clickjacked.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Send the full URL to our own origin, only the bare origin to anyone else —
  // so Maps and WhatsApp never receive the page a guest came from.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
];

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
