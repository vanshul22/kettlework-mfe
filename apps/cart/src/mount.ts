import { createApp, version as vueVersion } from 'vue'
import Cart from './Cart.vue'

declare const __BUILD_TIME__: string
declare const __APP_VERSION__: string

/** Shown in the shell's X-ray overlay and Remotes panel. */
export const meta = {
  name: 'cart',
  team: 'Checkout team',
  framework: `Vue ${vueVersion}`,
  version: __APP_VERSION__,
  builtAt: __BUILD_TIME__,
  shares: [] as string[],
}

/**
 * Same contract as the React app: mount(element) -> unmount().
 * The shell can't tell (and doesn't need to know) that this one is Vue.
 */
export function mount(el: HTMLElement): () => void {
  const app = createApp(Cart)
  app.mount(el)
  return () => app.unmount()
}
