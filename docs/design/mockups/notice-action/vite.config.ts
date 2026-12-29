import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  root: import.meta.dirname,
  plugins: [react(), tailwindcss()],
  server: { port: Number(process.env.MOCKUP_PORT ?? 4317), strictPort: true, fs: { strict: false } },
});
