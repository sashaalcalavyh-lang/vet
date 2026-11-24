import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://vet-api.142.132.233.38.sslip.io',
        changeOrigin: true,
        secure: true,
      },
    },
  },
});
