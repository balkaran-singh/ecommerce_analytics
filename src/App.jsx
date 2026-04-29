import { lazy, Suspense, useState } from 'react'
import './App.css'
import { hasAdminSession, loginAdmin, logoutAdmin } from './api'

const InventoryTable = lazy(() => import('./components/InventoryTable'))
const AnalyticsCharts = lazy(() => import('./components/AnalyticsCharts'))
const PerformanceTab = lazy(() => import('./components/PerformanceTab'))
const LoginPage = lazy(() => import('./components/LoginPage'))

const TABS = [
  { id: 'inventory', label: 'Inventory' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'performance', label: 'Query Performance' },
]

function App() {
  const [activeTab, setActiveTab] = useState('inventory')
  const [visitedTabs, setVisitedTabs] = useState(['inventory'])
  const [isAuthenticated, setIsAuthenticated] = useState(hasAdminSession)

  const handleLogin = async ({ email, password }) => {
    await loginAdmin({ email, password })
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    logoutAdmin()
    setIsAuthenticated(false)
  }

  const handleTabChange = (tabId) => {
    setActiveTab(tabId)
    setVisitedTabs((current) => (current.includes(tabId) ? current : [...current, tabId]))
  }

  if (!isAuthenticated) {
    return (
      <Suspense
        fallback={
          <section className="panel">
            <p className="status-text">Loading login...</p>
          </section>
        }
      >
        <LoginPage onLogin={handleLogin} />
      </Suspense>
    )
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-content">
          <p className="eyebrow">Admin Console</p>
          <h1>E-Commerce Analytics Dashboard</h1>
          <p className="subtitle">
            MongoDB-first inventory operations, aggregation pipelines, and index performance insights.
          </p>
        </div>
        <button type="button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <nav className="tabs" aria-label="Dashboard sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={tab.id === activeTab ? 'tab active' : 'tab'}
              onClick={() => handleTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main>
        <Suspense
          fallback={
            <section className="panel">
              <p className="status-text">Loading section...</p>
            </section>
          }
        >
          {visitedTabs.includes('inventory') ? (
            <div className={activeTab === 'inventory' ? 'tab-panel-active' : 'tab-panel-hidden'}>
              <InventoryTable />
            </div>
          ) : null}
          {visitedTabs.includes('analytics') ? (
            <div className={activeTab === 'analytics' ? 'tab-panel-active' : 'tab-panel-hidden'}>
              <AnalyticsCharts />
            </div>
          ) : null}
          {visitedTabs.includes('performance') ? (
            <div className={activeTab === 'performance' ? 'tab-panel-active' : 'tab-panel-hidden'}>
              <PerformanceTab />
            </div>
          ) : null}
        </Suspense>
      </main>
    </div>
  )
}

export default App
