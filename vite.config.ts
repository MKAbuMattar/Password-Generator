import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Strict CSP on the built page only: dev mode injects inline styles and a websocket.
const csp: Plugin = {
  name: 'csp',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace(
      '<meta charset="UTF-8" />',
      `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self' https://api.pwnedpasswords.com; object-src 'none'; base-uri 'self'; form-action 'none'" />`,
    ),
};

export default defineConfig({
  // Relative asset URLs: the same build works on GitHub Pages (/Password-Generator/) and Vercel (/).
  base: './',
  // The lazy zxcvbn dictionary chunk is ~1.2 MB by design.
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1500,
    // Never inline fonts as data: URLs; the CSP only allows fonts from 'self'.
    assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined),
  },
  plugins: [
    csp,
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script',
      manifest: {
        name: 'Pracryptmate',
        short_name: 'Pracryptmate',
        description: 'Offline password and passphrase generator with strength and breach checks.',
        theme_color: '#0e1116',
        background_color: '#0e1116',
        display: 'standalone',
        icons: [
          { src: 'logo192.png', sizes: '192x192', type: 'image/png' },
          { src: 'logo512.png', sizes: '512x512', type: 'image/png' },
          { src: 'logo512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Passphrase', url: './?mode=passphrase' },
          { name: 'PIN', url: './?mode=pin' },
          { name: 'Check a password', url: './?tab=check' },
        ],
      },
      workbox: {
        // Shortcut URLs carry ?mode= / ?tab=; serve the precached page for them offline.
        navigateFallback: 'index.html',
        // zxcvbn dictionaries are one ~1.5 MB chunk; precache it so the checker works offline.
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest,woff2}'],
      },
    }),
  ],
});
