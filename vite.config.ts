import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

const pages = [
  'about-us', 'contact-us', 'terms-and-conditions', 'privacy-policy',
  'refund-and-cancellation-policy', 'shipping-and-delivery-policy', 'disclaimer',
];

export default defineConfig({
  plugins: [react()],
  build: {
    modulePreload: { polyfill: false },
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        notfound: resolve(__dirname, '404.html'),
        register: resolve(__dirname, 'register.html'),
        sponsor: resolve(__dirname, 'sponsor.html'),
        notices: resolve(__dirname, 'notices.html'),
        songs: resolve(__dirname, 'songs.html'),
        finance: resolve(__dirname, 'finance.html'),
        accommodation: resolve(__dirname, 'accommodation.html'),
        district: resolve(__dirname, 'district.html'),
        project: resolve(__dirname, 'project.html'),
        reception: resolve(__dirname, 'reception.html'),
        verify: resolve(__dirname, 'verify.html'),
        pass: resolve(__dirname, 'pass.html'),
        crew: resolve(__dirname, 'crew.html'),
        guests: resolve(__dirname, 'guests.html'),
        abstracts: resolve(__dirname, 'abstracts.html'),
        cultural: resolve(__dirname, 'cultural.html'),
        pay: resolve(__dirname, 'pay.html'),
        clip: resolve(__dirname, 'clip.html'),
        modify: resolve(__dirname, 'modify.html'),
        memories: resolve(__dirname, 'memories.html'),
        ...Object.fromEntries(pages.map((p) => [p, resolve(__dirname, `${p}.html`)])),
      },
    },
  },
});
