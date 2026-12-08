import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

function collectDistFiles(dir, root = dir) {
  const entries = readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return collectDistFiles(full, root);
    const rel = `/${relative(root, full).replace(/\\/g, '/')}`;
    if (rel === '/sw.js' || rel.endsWith('.map')) return [];
    return [rel];
  });
}

function pwaPrecachePlugin() {
  return {
    name: 'devpulse-pwa-precache',
    apply: 'build',
    closeBundle() {
      const distDir = join(import.meta.dirname, 'dist');
      const swPath = join(distDir, 'sw.js');
      const files = ['/', ...collectDistFiles(distDir)];
      const version = Date.now().toString(36);
      const swSource = readFileSync(swPath, 'utf8')
        .replace('__CACHE_VERSION__', version)
        .replace(
          "['/', '/index.html', '/favicon.svg', '/manifest.webmanifest']",
          JSON.stringify([...new Set(files)]),
        );
      writeFileSync(swPath, swSource, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), pwaPrecachePlugin()],
});
