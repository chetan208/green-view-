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
      { source: '/admin', destination: '/erp', permanent: false },
      ...['admissions', 'calendar', 'contact', 'hero-images', 'media', 'notices', 'papers', 'results'].map(section => ({
        source: '/admin/' + section,
        destination: '/erp?module=' + (section === 'results' ? 'toppers' : section),
        permanent: false,
      })),
      { source: '/admin/:path*', destination: '/erp', permanent: false },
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
