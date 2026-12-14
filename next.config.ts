import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    qualities: [25, 50, 75, 100],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/auth/teacher/login',
        destination: '/auth/login',
        permanent: false,
      },
      {
        source: '/auth/student/login',
        destination: '/auth/login',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
