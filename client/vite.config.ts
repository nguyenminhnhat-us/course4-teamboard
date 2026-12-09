import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// CLIENT_PORT / API_URL let Playwright run its own copy (5174 → 3100) next to `npm run dev`.
export default defineConfig({
  plugins: [react()],
  server: {
    port: Number(process.env.CLIENT_PORT) || 5173,
    strictPort: true,
    proxy: { '/api': process.env.API_URL || 'http://localhost:3000' },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test-setup.ts'],
    passWithNoTests: true,
  },
});
