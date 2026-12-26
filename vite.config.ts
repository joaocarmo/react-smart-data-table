/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }) => ({
  plugins: command === 'serve' ? [react()] : [],
  server: {
    port: 3000,
  },
  build: {
    lib: {
      entry: ['lib/index.ts', 'lib/css/basic.css'],
      formats: ['es'],
      fileName: 'react-smart-data-table.es',
    },
    rollupOptions: {
      external: [
        'change-case',
        'clsx',
        'escape-string-regexp',
        'flat',
        'linkifyjs',
        'react',
        'react/jsx-runtime',
      ],
      output: {
        assetFileNames: 'react-smart-data-table.[ext]',
      },
    },
    outDir: 'dist',
    cssCodeSplit: true,
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['lib/**/*.test.{ts,tsx}'],
    css: true,
    mockReset: false,
  },
}))
