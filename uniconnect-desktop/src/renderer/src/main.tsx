import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '@uniconnect/web/app/App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App apiUrl={import.meta.env.VITE_API_URL ?? 'http://localhost/api'} plataforma="escritorio" />
  </StrictMode>
)
