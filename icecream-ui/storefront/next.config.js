const nextConfig = {
  env: {},
  images: {
    // Next 16 blocks image optimization for local/private hosts (the local Garage storage on
    // localhost:38012). Allow it in development only.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== 'production',
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '38012',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'icecream-storage.sanlab.zone',
        pathname: '/**',
      },
    ],
  },
  logging: {
    fetches: {
      fullUrl: true,
      hmrRefreshes: true,
    },
  },
  experimental: {
    authInterrupts: true,
  },
  output: 'standalone',
}

module.exports = nextConfig
