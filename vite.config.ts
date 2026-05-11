import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      external: [],
    },
    lib: {
      entry: 'src/main.ts',
      formats: ['cjs'],
      fileName: () => 'markedit-prosemark.js',
    },
    minify: false,
  },
});