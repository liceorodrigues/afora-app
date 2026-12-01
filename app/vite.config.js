import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Installable PWA: works offline after the first visit and can be added to the
// home screen on Android (Chrome: "Instalar app") and iOS (Safari: Compartilhar › Adicionar à Tela de Início).
export default defineConfig({
  // relative base: the build works from any URL/sub-folder (GitHub Pages, Netlify, Vercel, own server)
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['assets/**/*', 'icons/*'],
      manifest: {
        name: 'AFORA · Experiências em Brasília',
        short_name: 'AFORA',
        description: 'A vida acontece quando você sai do automático.',
        lang: 'pt-BR',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#4d2535',
        theme_color: '#4d2535',
        categories: ['lifestyle', 'entertainment', 'travel'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff,woff2,png,jpg,svg}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: 'index.html',
        // the pitch deck (public/pitch) is a separate site: keep it out of the app's offline cache
        navigateFallbackDenylist: [/\/pitch\//],
        globIgnores: ['pitch/**']
      }
    })
  ]
});
