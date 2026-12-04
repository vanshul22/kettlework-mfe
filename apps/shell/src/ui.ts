import { createStore } from './store'

export type Route = 'store' | 'learn'
export type DockTab = 'events' | 'remotes' | 'diagram'

export interface UI {
  xray: boolean
  dockOpen: boolean
  dockTab: DockTab
  route: Route
  /** Index of the active guided-tour step, or null when the tour is closed. */
  tour: number | null
}

const routeFromHash = (): Route => (location.hash.startsWith('#/learn') ? 'learn' : 'store')

export const ui = createStore<UI>({
  xray: false,
  dockOpen: false,
  dockTab: 'events',
  route: routeFromHash(),
  tour: null,
})

window.addEventListener('hashchange', () => ui.set({ route: routeFromHash() }))

export function go(route: Route) {
  location.hash = route === 'learn' ? '#/learn' : '#/'
  ui.set({ route })
}

/* Toasts: tiny, auto-dismissing status messages owned by the shell. */
export interface Toast {
  id: number
  kind: 'info' | 'error' | 'success'
  title: string
  body?: string
}
export const toasts = createStore<{ items: Toast[] }>({ items: [] })

let toastId = 0
export function toast(kind: Toast['kind'], title: string, body?: string) {
  const id = ++toastId
  toasts.set((s) => ({ items: [...s.items.slice(-2), { id, kind, title, body }] }))
  setTimeout(() => dismissToast(id), 5200)
}
export function dismissToast(id: number) {
  toasts.set((s) => ({ items: s.items.filter((t) => t.id !== id) }))
}
