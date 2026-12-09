import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/fraunces/full-italic.css'
import '@fontsource/instrument-sans/latin-400.css'
import '@fontsource/instrument-sans/latin-500.css'
import '@fontsource/instrument-sans/latin-600.css'
import './styles.css'
import App from './App.jsx'
import { ShopProvider } from './store.jsx'

createRoot(document.getElementById('root')).render(
  <ShopProvider>
    <App />
  </ShopProvider>
)
