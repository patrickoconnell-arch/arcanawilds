/**
 * vite.config.ts — Vite build configuration for Arcana Wilds
 *
 * Key settings:
 * - assetsInlineLimit: 0 — Never inline assets. Sprites/audio stay as files.
 * - base: './' — Relative paths so the game works when deployed to any subdirectory.
 * - server port: 3000 — Dev server at localhost:3000.
 */
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
  server: {
    port: 3000,
    open: true,
  },
  resolve: {
    alias: {
      '@': '/src',
    },
  },
});
