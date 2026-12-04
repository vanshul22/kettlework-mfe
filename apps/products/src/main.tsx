// Standalone entry: lets the Products app run completely on its own (no shell).
import '@fontsource-variable/bricolage-grotesque'
import './standalone.css'
import { mount } from './mount'

mount(document.getElementById('root')!)
