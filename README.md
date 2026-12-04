# Kettlework: a live micro frontend demo

A small coffee-gear store that is really **three separate apps**, built and deployed independently, then composed in the browser. Open it, flip **X-ray**, and the architecture becomes visible.

| App | Stack | Owns | Port |
| --- | --- | --- | --- |
| `apps/shell` | React 19 | Layout, header, routing, inspector, loads the others | 5173 |
| `apps/products` | React 19 | Product catalog and its data | 5174 |
| `apps/cart` | **Vue 3** | Cart, totals, checkout, saved cart | 5175 |

Integration uses **Module Federation** (`@module-federation/vite`). Everything is static files, so hosting is free.

## Run it locally

```bash
npm install
npm run start      # builds all three, serves them on 5173 / 5174 / 5175
# open http://localhost:5173
```

For development with hot reload: `npm run dev`.
Each app also runs alone: open `localhost:5174` or `localhost:5175`.

## The 2-minute interview demo

Open the site and press **Guided tour** (or follow this by hand).

1. **"This page is three apps."** Press `X` (X-ray). Each dashed frame is a separate app with its team, framework, version and real load time.
2. **"Different frameworks, one page."** Products is React, Cart is Vue. The shell can't tell, because every app exposes the same contract: `mount(element) → unmount()`.
3. **"They talk through events."** Click *Add to cart*. Open the **Events** tab (the message crossing from Products to Cart to the header badge) or the **Map** tab (a dot travels along the real path).
4. **"One failure doesn't break the store."** Open **Apps** and switch Cart to *Offline*. Only the Cart frame errors. Add a product anyway: Products still works and the shell explains that nobody received the event. Switch Cart back on and the saved cart returns.
5. **"Teams ship independently."** In **Apps**, each app has its own version, build time and URL. Redeploy the Cart and the shell picks it up on the next load, with no shell deploy.
6. Finish on **How it works** for the diagram, the "why and when not to" section, and 12 interview questions with answers.

## How it works (the files to point at)

| Concept | Where |
| --- | --- |
| Federation config, remotes known only by URL | `apps/shell/vite.config.ts` |
| Loading with timeout and retry, plus the outage switch | `apps/shell/src/loader.ts` |
| Slot: loading skeleton, fallback, per-app isolation | `apps/shell/src/components/RemoteSlot.tsx` |
| What a remote exposes (`mount`, `meta`) | `apps/products/src/mount.tsx`, `apps/cart/src/mount.ts` |
| Event contract (each app keeps its own copy) | `apps/*/src/events.ts` |
| Design tokens lent by the shell (`--mfe-*`) | `apps/shell/src/styles.css` |
| Caching headers (`remoteEntry.js` is never cached) | `apps/*/vercel.json` |

**Gotchas worth mentioning:**
- A remote must fetch its own data from its own origin (`new URL(import.meta.url).origin`), because a bare `/products.json` would hit the shell's server.
- The Vite federation plugin registers remotes under a namespaced internal name, so overriding one at runtime means looking up the real registration (see `findRegistered` in `loader.ts`).

## Deploy for free on Vercel (Hobby plan)

Everything is static, so there are no functions, databases or paid features. Deploy the **remotes first**, because the shell needs their URLs at build time.

```bash
npm i -g vercel         # or use npx vercel
vercel login            # one time, opens the browser

# 1. remotes (each becomes its own Vercel project)
cd apps/products && vercel deploy --prod && cd ../..
cd apps/cart     && vercel deploy --prod && cd ../..

# 2. shell: tell it where the remotes live, then deploy
cd apps/shell
vercel env add VITE_PRODUCTS_URL production   # e.g. https://kettlework-products.vercel.app
vercel env add VITE_CART_URL production       # e.g. https://kettlework-cart.vercel.app
vercel deploy --prod
```

Each app is self-contained (its own `package.json` and `vercel.json`), so it deploys on its own. That is the point of the architecture.

To redeploy one app, run `vercel deploy --prod` inside that app's folder. The shell does not need redeploying when a remote changes.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | All three apps with hot reload |
| `npm run build` | Builds products, cart, then shell |
| `npm run preview` | Serves the three production builds |
| `npm run start` | Build, then preview |
| `npm run typecheck` | Type-checks every app |
