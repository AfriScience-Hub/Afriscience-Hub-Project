import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The API is proxied through src/app/api/proxy/[...path]/route.ts, not a
  // rewrite. Next's rewrite proxy hard-caps external destinations at 30s and
  // answers with an empty 500, which is what made the first request after a
  // Render cold start fail. The route handler has no such cap. Keeping requests
  // same-origin also keeps the HttpOnly refresh cookie first-party (a direct
  // call to the backend would be treated as a third-party cookie and dropped).
  // Set NEXT_PUBLIC_API_URL=/api/proxy.
  httpAgentOptions: {
    // Render closes idle keep-alive sockets; reusing a dead one produced
    // intermittent ECONNRESETs that looked like random 500s.
    keepAlive: false,
  },
  // When FedCM is disabled, the Google Sign-In popup falls back to a normal
  // popup window. It needs same-origin-allow-popups to communicate back to
  // this page; without it the popup opens blank or never returns a token.
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
        ],
      },
    ];
  },
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'fastly.picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
      {
        protocol: 'https',
        hostname: 'flagcdn.com',
      },
      {
        protocol: 'https',
        hostname: 'afriscience-buckset.s3.eu-north-1.amazonaws.com',
      },
    ],
  },
};

export default nextConfig;
