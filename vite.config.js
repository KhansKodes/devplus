import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';

const pages = [
  '',
  'register',
  'login',
  'reset-password',
  'dashboard',
  'explore',
  'stacks',
  'stacks/detail',
  'settings',
];
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        pages.map((p) => [p || 'home', resolve(import.meta.dirname, p, 'index.html')]),
      ),
    },
  },
});
