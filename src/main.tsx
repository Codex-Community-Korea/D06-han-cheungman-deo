import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { requestChat } from './ai/client'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App
      cameraPreview={new URLSearchParams(window.location.search).get('preview') === 'camera'}
      requestChat={import.meta.env.VITE_USE_CHAT_API === 'true' ? requestChat : undefined}
    />
  </StrictMode>,
)
