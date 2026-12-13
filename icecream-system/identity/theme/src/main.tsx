import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { KcPage } from './kc.gen'

const bootstrap = async () => {
  if (import.meta.env.DEV && window.kcContext === undefined) {
    const { getPreviewKcContext } = await import('./login/mocks')
    window.kcContext = getPreviewKcContext()
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      {window.kcContext === undefined ? <h1>No Keycloak context</h1> : <KcPage kcContext={window.kcContext} />}
    </StrictMode>,
  )
}

void bootstrap()
