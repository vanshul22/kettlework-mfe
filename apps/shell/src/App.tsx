import { Dock } from './components/Dock'
import { Header } from './components/Header'
import { Learn } from './components/Learn'
import { RemoteSlot } from './components/RemoteSlot'
import { Toasts } from './components/Toasts'
import { startTour, Tour } from './components/Tour'
import { useStore } from './store'
import { ui } from './ui'

export default function App() {
  const { xray, dockOpen, route } = useStore(ui)

  return (
    <div className="app" data-xray={xray ? 'on' : 'off'} data-dock={dockOpen ? 'open' : 'closed'} data-route={route}>
      <Header onTour={() => startTour(0)} />

      {/* Both pages stay mounted so remotes and the event log keep their state when you switch tabs. */}
      <main className="page" hidden={route !== 'store'}>
        <div className="stage" data-tour="stage">
          <RemoteSlot name="products" tour="slot-products" />
          <div className="cart-col">
            <RemoteSlot name="cart" tour="slot-cart" />
          </div>
        </div>
      </main>

      <Learn hidden={route !== 'learn'} />
      {route === 'store' && <Dock />}

      <Toasts />
      <Tour />
    </div>
  )
}
