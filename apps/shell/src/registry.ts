import { createStore } from './store'

export type RemoteName = 'products' | 'cart'
export type Status = 'loading' | 'loaded' | 'failed'

/** What every remote exports next to mount(); shown in the X-ray overlay. */
export interface RemoteMeta {
  name: string
  team: string
  framework: string
  version: string
  builtAt: string
  shares: string[]
}

export interface RemoteState {
  name: RemoteName
  label: string
  team: string
  framework: string
  /** CSS color for this team, used everywhere (frame, chips, diagram). */
  color: string
  origin: string
  /** The remoteEntry.js URL the shell currently points at. */
  entry: string
  offline: boolean
  status: Status
  ms?: number
  meta?: RemoteMeta
  error?: string
  attempts: number
  /** Bumped to force the slot to unmount and load again. */
  generation: number
}

const identity = {
  products: { label: 'Products', team: 'Catalog team', framework: 'React', color: 'var(--products)' },
  cart: { label: 'Cart', team: 'Checkout team', framework: 'Vue', color: 'var(--cart)' },
} as const

function initial(name: RemoteName): RemoteState {
  const origin = __REMOTES__[name]
  return {
    name,
    ...identity[name],
    origin,
    entry: `${origin}/remoteEntry.js`,
    offline: false,
    status: 'loading',
    attempts: 0,
    generation: 0,
  }
}

export const registry = createStore<Record<RemoteName, RemoteState>>({
  products: initial('products'),
  cart: initial('cart'),
})

export function patchRemote(name: RemoteName, patch: Partial<RemoteState>) {
  registry.set((s) => ({ ...s, [name]: { ...s[name], ...patch } }))
}

export const shellInfo = { version: __APP_VERSION__, builtAt: __BUILD_TIME__ }
