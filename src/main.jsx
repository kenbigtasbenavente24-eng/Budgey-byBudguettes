import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { loadData } from './storage'

// Saved data is loaded first, so the app never starts (and saves) with nothing
loadData().then((data) => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App data={data} />
    </StrictMode>,
  )
})
