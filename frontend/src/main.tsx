import { createRoot } from 'react-dom/client'
import './styles/globals.css'
import App from './App'

try {
  const legacyStore = localStorage.getItem('testgen-app-store')
  if (legacyStore && !localStorage.getItem('testgen-settings')) {
    const parsed = JSON.parse(legacyStore)
    if (parsed?.state?.settings) {
      parsed.state.settings.useMock = false
      localStorage.setItem('testgen-settings', JSON.stringify(parsed.state.settings))
    }
  }
  localStorage.removeItem('testgen-app-store')

  const token = localStorage.getItem('testgen_token')
  if (token) {
    const payload = JSON.parse(atob(token.split('.')[1]))
    if (payload.exp * 1000 < Date.now()) {
      localStorage.removeItem('testgen_token')
    }
  }
} catch {
  // ignore bootstrap storage issues
}

createRoot(document.getElementById('root')!).render(<App />)
