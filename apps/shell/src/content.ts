import type { DockTab } from './ui'

export interface TourStep {
  id: string
  /** Matches a data-tour attribute in the page. */
  target: string
  title: string
  body: string
  xray: boolean
  dock?: { open: boolean; tab?: DockTab }
}

export const TOUR: TourStep[] = [
  {
    id: 'overview',
    target: 'stage',
    title: 'One page, three apps',
    body: 'Nothing here is bundled together. The shell, the product catalog and the cart are separate apps, built and deployed on their own, then stitched together in your browser. Each dashed frame is one app.',
    xray: true,
    dock: { open: false },
  },
  {
    id: 'shell',
    target: 'header',
    title: 'The shell is the frame',
    body: 'The shell owns the header, the page layout, routing and the inspector below. It knows where the other apps live (one URL each) and nothing about what is inside them.',
    xray: true,
    dock: { open: false },
  },
  {
    id: 'products',
    target: 'slot-products',
    title: 'Products: a React team’s app',
    body: 'Loaded at runtime from its own URL. It owns its catalog data and its own styles (CSS Modules), and shares React with the shell so the browser downloads it once.',
    xray: true,
    dock: { open: false },
  },
  {
    id: 'cart',
    target: 'slot-cart',
    title: 'Cart: a Vue team’s app',
    body: 'Same page, different framework. The shell can’t tell, because every app exposes the same small contract: mount(element), which returns unmount(). The Cart team ships its own copy of Vue.',
    xray: true,
    dock: { open: false },
  },
  {
    id: 'events',
    target: 'dock',
    title: 'Apps talk through events',
    body: 'Click “Add to cart” on any product. Products fires an event on window, Cart hears it and updates, then announces the new count so the header badge changes. Nobody imports anyone else’s code.',
    xray: true,
    dock: { open: true, tab: 'events' },
  },
  {
    id: 'outage',
    target: 'stage',
    title: 'A failure stays contained',
    body: 'Take the Cart offline. The shell points at an address that doesn’t exist, the load really fails, and only the Cart frame shows an error. Products keeps working. Try adding a product while the cart is down.',
    xray: true,
    dock: { open: true, tab: 'diagram' },
  },
  {
    id: 'deploy',
    target: 'dock',
    title: 'Teams ship on their own',
    body: 'Each app has its own version, build time and URL. Deploy a new Cart and the shell picks it up on the next page load, because remoteEntry.js is never cached. No shell redeploy and no release train.',
    xray: true,
    dock: { open: true, tab: 'remotes' },
  },
]

export const COMPARE = {
  monolith: [
    'One codebase and one release train for every team',
    'A small change redeploys the whole frontend',
    'One framework and one version for the entire product',
    'A bug in one area can take down the whole page',
  ],
  micro: [
    'Each team owns a slice from UI to deploy',
    'Ship one slice without touching the others',
    'Teams pick and upgrade their own framework',
    'A failure can be contained to one frame',
  ],
  price:
    'The price is more moving parts: contracts between apps to keep stable, shared libraries to version, a design language to keep consistent, and more to deploy and monitor. For one team and one product it is usually not worth it.',
}

export interface Concept {
  title: string
  text: string
  where: string
  /** Tour step to jump to for a live demonstration. */
  step: number
}

export const CONCEPTS: Concept[] = [
  {
    title: 'Composition',
    text: 'The shell loads each app’s remoteEntry.js in the browser, at runtime, using Module Federation. It stores a URL per app and nothing else, so there is no build-time dependency between them.',
    where: 'apps/shell/src/loader.ts',
    step: 0,
  },
  {
    title: 'A framework-agnostic contract',
    text: 'Every app exposes one module with mount(element) and unmount(). React and Vue both fit, so the shell never imports a component from a remote.',
    where: 'apps/products/src/mount.tsx · apps/cart/src/mount.ts',
    step: 3,
  },
  {
    title: 'Communication',
    text: 'Apps publish and subscribe to events on window. They are fire-and-forget, so a sender never knows who is listening, and the contract is just an event name plus a payload shape.',
    where: 'src/events.ts in each app',
    step: 4,
  },
  {
    title: 'Isolation',
    text: 'Styles are scoped inside each app (CSS Modules in React, scoped styles in Vue). The shell wraps each remote in a slot with a loading state, a timeout, one retry and a fallback.',
    where: 'apps/shell/src/components/RemoteSlot.tsx',
    step: 5,
  },
  {
    title: 'Independent deploys',
    text: 'Three Vercel projects, three URLs. remoteEntry.js is served with no-cache and hashed chunks are cached forever, so a new release goes live without redeploying the shell.',
    where: 'apps/*/vercel.json',
    step: 6,
  },
]

export const QA: { q: string; a: string }[] = [
  {
    q: 'What is a micro frontend?',
    a: 'It applies microservice thinking to the UI. A page is composed of independently built, tested and deployed frontend apps, each owned by one team, with a thin shell that assembles them. Teams can release without waiting for each other.',
  },
  {
    q: 'Why not just use iframes?',
    a: 'Iframes isolate strongly but cost a lot in user experience: separate scrolling and focus, hard deep links and routing, awkward responsive layout, no shared dependencies and accessibility gaps. Module Federation runs every app in the same page, so layout, focus and shared libraries behave normally. The trade-off is weaker isolation, which you handle with scoped styles and explicit contracts.',
  },
  {
    q: 'How is this different from npm packages, single-spa or Web Components?',
    a: 'Build-time packages are simple but couple releases: every change needs a shell rebuild, which defeats independent deploys. single-spa orchestrates app lifecycles (mount and unmount, routing); Module Federation handles loading and sharing code, and the two combine well. Web Components give a native boundary and Shadow DOM isolation, but have rough edges with forms, styling and server rendering.',
  },
  {
    q: 'How do shared dependencies work, and what if versions differ?',
    a: 'Each app declares a shared list. At runtime the federation layer negotiates one copy per package, picking the highest compatible version. Marking React as a singleton guarantees there is only one on the page. When ranges are incompatible you get a warning or a second copy. Here Shell and Products share React, while Vue stays private to Cart because nobody else uses it.',
  },
  {
    q: 'How do micro frontends communicate?',
    a: 'Prefer loose coupling: events, URL state, or props passed at mount time. Avoid a shared global store, which recreates the monolith. Keep the event list small and versioned. In this demo Products emits cart:add, Cart replies with cart:updated, and the shell badge listens. Cart also saves to localStorage so it can restore itself after an outage.',
  },
  {
    q: 'What happens when one micro frontend fails?',
    a: 'The shell wraps each one in a slot with a timeout, a retry and a fallback, so the page degrades instead of breaking. Try it: switch on X-ray, open the Apps tab and take the Cart offline. Only the Cart frame errors, and the rest of the store keeps working.',
  },
  {
    q: 'How do you handle routing?',
    a: 'The shell owns top-level routes and maps each one to an app. Each app owns the routes beneath its prefix. They coordinate through the URL, not through a shared router instance. Here the shell routes between Store and How it works with the URL hash.',
  },
  {
    q: 'How do you keep the design consistent?',
    a: 'Scope each app’s CSS so nothing leaks, and share design tokens (colors, spacing, type) as CSS variables from the shell. Share a component library only for low-level primitives, because a big shared library couples every team again. Here the shell sets --mfe-ink, --mfe-surface and others, and each app reads them with fallbacks so it also runs standalone.',
  },
  {
    q: 'How are they deployed and cached?',
    a: 'Each app has its own pipeline and URL. The shell only stores the remoteEntry.js address. remoteEntry.js is served with no-cache so releases appear immediately, and hashed chunks are cached as immutable. The risk is a breaking change to a contract, which you manage with versioned events, contract tests and fast rollbacks.',
  },
  {
    q: 'What about performance?',
    a: 'Costs include extra requests, a waterfall (shell, then remoteEntry.js, then chunks) and duplicated libraries. Mitigate with shared singletons, preloading remote entries, lazy-loading below the fold and performance budgets per app. The Apps tab shows real load times.',
  },
  {
    q: 'How do you test them?',
    a: 'Unit and component tests inside each app, contract tests for mount() and the event payloads, and a small set of end-to-end tests against the composed shell in a preview environment. Every app can also run standalone, which is what makes isolated testing practical.',
  },
  {
    q: 'When should you not use micro frontends?',
    a: 'With one team or a small product, when the UI is tightly coupled, or when you have no platform capacity to run several pipelines. The overhead is real. They pay off with multiple teams, independent release cadences, large codebases, or migrating gradually from a legacy framework.',
  },
]

