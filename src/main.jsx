import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { loadData } from './storage'

// Saved data is loaded first, so the app never starts (and saves) with nothing
const root = createRoot(document.getElementById('root'))

loadData().then(
  (data) =>
    root.render(
      <StrictMode>
        <App data={data} />
      </StrictMode>,
    ),
  (err) => {
    console.error('Could not open saved data:', err)
    root.render(<p role="alert">Budgey could not open your saved data. Nothing was deleted. Close other Budgey tabs and reload.</p>)
  },
)
