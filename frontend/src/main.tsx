import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import '@fontsource-variable/jost'
import '@fontsource-variable/cormorant-garamond'
import './app/index.css'
import App from './app/App.tsx'
import { store } from './app/app.store'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)
