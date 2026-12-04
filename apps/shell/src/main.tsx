import '@fontsource-variable/bricolage-grotesque/wdth.css'
import '@fontsource-variable/jetbrains-mono'
import './styles.css'
import { createRoot } from 'react-dom/client'
import App from './App'
import { startBus } from './bus'

// Start listening before any remote loads, so no event is ever missed.
startBus()

createRoot(document.getElementById('root')!).render(<App />)
