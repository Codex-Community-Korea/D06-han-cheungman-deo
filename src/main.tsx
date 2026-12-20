import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App cameraPreview={new URLSearchParams(window.location.search).get('preview') === 'camera'} />
  </StrictMode>,
)
