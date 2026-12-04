import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// base './' so the build works under a GitHub Pages sub-path
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    react(),
    mode !== 'test' &&
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icons/*.png'],
        workbox: { globPatterns: ['**/*.{js,css,html,png}'] },
        manifest: {
          name: 'おしたくたいまー',
          short_name: 'おしたく',
          lang: 'ja',
          display: 'fullscreen',
          orientation: 'landscape',
          start_url: './',
          scope: './',
          background_color: '#e8f1f8',
          theme_color: '#e8f1f8',
          icons: [
            { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
      }),
  ],
}));
