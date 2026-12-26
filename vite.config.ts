import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative paths so the same build runs as a hosted site, inside the Claude artifact and inside the Capacitor app.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
