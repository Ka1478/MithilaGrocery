// frontend/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo.png', 'icon-192.png', 'icon-512.png'],
      manifest: {
        name:             'MithilaGrocery — Daily Essentials',
        short_name:       'MithilaGrocery',
        description:      'मिथिला का भरोसा, हर घर तक — Fresh groceries delivered fast',
        theme_color:      '#16a34a',
        background_color: '#ffffff',
        display:          'standalone',
        start_url:        '/',
        scope:            '/',
        orientation:      'portrait',
        lang:             'hi-IN',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any'      },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any'      },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Browse Products', url: '/products', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
          { name: 'My Orders',       url: '/orders',   icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
          { name: 'My Cart',         url: '/cart',     icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
        ],
        categories: ['food', 'shopping', 'lifestyle'],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api/],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/res\.cloudinary\.com\/.*/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'cloudinary-images',
              expiration: { maxEntries: 200, maxAgeSeconds: 86400 },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              expiration: { maxEntries: 20, maxAgeSeconds: 31536000 },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],

  server: {
    port: 5173,
    proxy: {
      '/api': {
        target:       'http://localhost:5000',
        changeOrigin: true,
        secure:       false,
      },
    },
  },

  build: {
    outDir:    'dist',
    sourcemap: false,
  },
});