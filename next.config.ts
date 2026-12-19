import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/browes-jobs",
        destination: "/browse-jobs",
        permanent: true,
      },
      {
        source: "/browes-jobs/:path*",
        destination: "/browse-jobs/:path*",
        permanent: true,
      },
      {
        source: "/jobs",
        destination: "/browse-jobs",
        permanent: false,
      },
      {
        source: "/jobs/:path*",
        destination: "/browse-jobs/:path*",
        permanent: false,
      },
    ]
  },
}

export default nextConfig
