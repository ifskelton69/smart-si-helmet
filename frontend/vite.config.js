
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://smart-si-helmet.onrender.com',
        changeOrigin: true,
        secure: true,
      },
      '/socket.io': {
        target: 'https://smart-si-helmet.onrender.com',
        ws: true,
        changeOrigin: true,
        secure: true,
      },
    },
  },
});
