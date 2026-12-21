/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  trailingSlash: false,
  images: {
    unoptimized: true,
  },
  // Note: Handle www <-> non-www redirects in Vercel Project Settings -> Domains
  // (set iran-khanee.ir as Primary and redirect www.iran-khanee.ir to it)
  // to avoid double redirects or redirect loops.
};

export default nextConfig;
