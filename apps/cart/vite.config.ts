import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { federation } from '@module-federation/vite'
import pkg from './package.json'

const PORT = 5175

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'cart',
      filename: 'remoteEntry.js',
      exposes: { './mount': './src/mount.ts' },
      // Nothing shared: Vue is used only here, so the Cart team ships its own copy
      // and can upgrade Vue without asking the React teams.
      shared: {},
      dts: false,
    }),
  ],
  define: {
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  build: { target: 'esnext' },
  server: { port: PORT, strictPort: true, origin: `http://localhost:${PORT}`, cors: true },
  preview: { port: PORT, strictPort: true, cors: true },
})
