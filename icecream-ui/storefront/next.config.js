const nextConfig = {
  env: {},
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos'
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '38004'
      },{
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      }, {
        protocol: 'https',
        hostname: 'icecream-storage.sanlab.zone',
        pathname: '/**',
      }
    ],
  },
  logging: {
    fetches: {
      fullUrl: true,
      hmrRefreshes: true
    }
  },
  experimental: {
    authInterrupts: true,
    instrumentationHook: true,
  },
  output: 'standalone',
}

module.exports = nextConfig
