/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  transpilePackages: ['three'],
  images: {
    unoptimized: true,
  },
  async headers() {
    const immutableCache = [
      {
        key: 'Cache-Control',
        value: 'public, max-age=31536000, immutable',
      },
    ];
    return [
      { source: '/textures/:path*', headers: immutableCache },
      { source: '/brand/:path*', headers: immutableCache },
      { source: '/portfolio/:path*', headers: immutableCache },
      { source: '/models/:path*', headers: immutableCache },
      { source: '/env/:path*', headers: immutableCache },
    ];
  },
};

export default nextConfig;
