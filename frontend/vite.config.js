import { defineConfig } from 'vite';

export default defineConfig({
  // JSX automático: os componentes não precisam importar React.
  esbuild: { jsx: 'automatic' },
  server: {
    proxy: {
      '/api': { target: 'http://localhost:3000', rewrite: (path) => path.replace(/^\/api/, '') },
    },
  },
});
