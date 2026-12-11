import { useEffect, useState } from 'react'
import { Layout } from './components/Layout'
import { HubPage } from './pages/HubPage'
import { TOOLS_REGISTRY } from './tools/registry'

function getHashRoute(): string {
  const hash = window.location.hash.replace(/^#/, '')
  if (!hash || hash === '/') return '/'
  return hash.startsWith('/') ? hash : `/${hash}`
}

export function App() {
  const [route, setRoute] = useState<string>(getHashRoute)

  useEffect(() => {
    const onHashChange = () => setRoute(getHashRoute())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = (nextRoute: string) => {
    const normalized = nextRoute.startsWith('/') ? nextRoute : `/${nextRoute}`
    window.location.hash = `#${normalized}`
    setRoute(normalized)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const activeTool = TOOLS_REGISTRY.find(
    (t) => t.status === 'active' && `/${t.slug}` === route,
  )
  const ActiveToolComponent = activeTool?.component

  return (
    <Layout tools={TOOLS_REGISTRY} activeRoute={route} onNavigate={navigate}>
      {ActiveToolComponent ? (
        <ActiveToolComponent />
      ) : (
        <HubPage
          tools={TOOLS_REGISTRY}
          onSelectTool={(slug) => navigate(`/${slug}`)}
        />
      )}
    </Layout>
  )
}

export default App
