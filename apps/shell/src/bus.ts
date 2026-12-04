import { subscribe, type MfeEvent } from './events'
import { registry } from './registry'
import { createStore } from './store'
import { toast } from './ui'

export interface LoggedEvent extends MfeEvent {
  id: number
}

const MAX_EVENTS = 150
let seq = 0

export const bus = createStore<{ events: LoggedEvent[]; cartCount: number; cartTotal: number }>({
  events: [],
  cartCount: 0,
  cartTotal: 0,
})

export function clearEvents() {
  bus.set({ events: [] })
}

/** The shell listens to the same window events as everyone else; it gets no special access. */
export function startBus() {
  return subscribe((e) => {
    const payload = e.payload as { count?: number; total?: number } | undefined
    bus.set((s) => ({
      events: [{ ...e, id: ++seq }, ...s.events].slice(0, MAX_EVENTS),
      cartCount: e.type === 'cart:updated' ? (payload?.count ?? s.cartCount) : s.cartCount,
      cartTotal: e.type === 'cart:updated' ? (payload?.total ?? s.cartTotal) : s.cartTotal,
    }))

    if (e.type === 'cart:add' && registry.get().cart.status !== 'loaded') {
      toast(
        'error',
        'The cart is offline',
        'Products sent “add to cart”, but nobody received it. Events are fire-and-forget.',
      )
    }
    if (e.type === 'cart:checkout') {
      toast('success', 'Order placed', 'This is a demo, so nothing was charged.')
    }
  })
}
