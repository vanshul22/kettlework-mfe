import { version as reactVersion } from 'react'
import { createRoot } from 'react-dom/client'
import { ProductGrid } from './ProductGrid'

declare const __BUILD_TIME__: string
declare const __APP_VERSION__: string

/** Shown in the shell's X-ray overlay and Remotes panel. */
export const meta = {
  name: 'products',
  team: 'Catalog team',
  framework: `React ${reactVersion}`,
  version: __APP_VERSION__,
  builtAt: __BUILD_TIME__,
  shares: ['react', 'react-dom'],
}

/**
 * The contract every micro frontend in this demo fulfils:
 *   mount(element) -> unmount()
 * The shell doesn't care what's inside (React, Vue, anything else).
 */
export function mount(el: HTMLElement): () => void {
  // Resolve data relative to THIS app's origin, not the page that hosts us.
  // (A bare fetch('/products.json') would hit the shell's server and 404.)
  const origin = new URL(import.meta.url).origin
  const root = createRoot(el)
  root.render(<ProductGrid dataUrl={`${origin}/products.json`} />)
  return () => root.unmount()
}
