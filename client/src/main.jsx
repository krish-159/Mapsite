// ============================================================
// main.jsx — The Entry Point
//
// This is the very first file that runs.
// It takes our React App component and "mounts" it into the
// index.html's <div id="root"> element.
// ============================================================

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
