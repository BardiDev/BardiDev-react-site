import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const path = env.VITE_BASE_PATH?.replace(/^\/+|\/+$/g, '');
  const base = path ? '/' + path + '/' : '/';
  const api = env.VITE_API_ORIGIN?.trim();
  if (api && !(new URL(api).protocol === 'https:' && new URL(api).origin === api)) {
    throw new Error('VITE_API_ORIGIN must be an HTTPS origin without a trailing slash.');
  }
  return {
    base,
    plugins: [react(), {
      name: 'bardidev-dev-studio-entry',
      configureServer(server) {
        server.middlewares.use((request, _response, next) => {
          const url = new URL(request.url, 'http://127.0.0.1');
          if (url.pathname === base + 'studio/' || url.pathname === base + 'studio') {
            request.url = base + 'studio.html' + url.search;
          }
          next();
        });
      }
    }],
    server: { host: '127.0.0.1' },
    preview: { host: '127.0.0.1' },
    build: { rollupOptions: { input: {site: resolve('index.html'), studio: resolve('studio.html')} } }
  };
});
