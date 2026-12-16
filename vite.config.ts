import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  root: __dirname,
  base: '/',
  plugins: [react()],
  resolve: { alias: { '@shared': resolve(__dirname, 'shared') } },
  build: { outDir: 'dist', emptyOutDir: true },
  server: { port: 5173 }
});
