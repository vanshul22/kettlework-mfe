import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { federation } from '@module-federation/vite'
import pkg from './package.json'

const PORT = 5173

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Where the other apps live. On Vercel these are set to each project's production URL.
  const strip = (u: string) => u.replace(/\/$/, '')
  const products = strip(env.VITE_PRODUCTS_URL || 'http://localhost:5174')
  const cart = strip(env.VITE_CART_URL || 'http://localhost:5175')

  return {
    plugins: [
      react(),
      federation({
        name: 'shell',
        // The shell knows only a URL per app, never their code.
        remotes: {
          products: { type: 'module', name: 'products', entry: `${products}/remoteEntry.js` },
          cart: { type: 'module', name: 'cart', entry: `${cart}/remoteEntry.js` },
        },
        shared: {
          react: { singleton: true, requiredVersion: pkg.dependencies.react },
          'react-dom': { singleton: true, requiredVersion: pkg.dependencies['react-dom'] },
        },
        dts: false,
      }),
    ],
    define: {
      __REMOTES__: JSON.stringify({ products, cart }),
      __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
      __APP_VERSION__: JSON.stringify(pkg.version),
    },
    build: { target: 'esnext' },
    server: { port: PORT, strictPort: true, origin: `http://localhost:${PORT}` },
    preview: { port: PORT, strictPort: true },
  }
})
