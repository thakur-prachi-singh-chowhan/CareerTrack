import { useEffect, useState } from 'react'
import { applicationsApi } from '../lib/api'
import ApplicationList from '../components/ApplicationList'
import { getDashboardStats } from '../lib/dashboardStats'

const initialDashboard = {
  stats: null,
  applications: [],
}

function DashboardPage({ onNavigate, token, userName }) {
  const [dashboard, setDashboard] = useState(initialDashboard)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      setIsLoading(true)
      setError('')
      try {
        const [stats, applicationResponse] = await Promise.all([
          applicationsApi.stats(token),
          applicationsApi.list(token),
        ])

        if (!Array.isArray(applicationResponse?.applications)) {
          throw new Error('The server returned an invalid applications response.')
        }

        if (active) {
          setDashboard({
            stats: getDashboardStats(stats, applicationResponse.applications),
            applications: applicationResponse.applications,
          })
        }
      } catch (loadError) {
        if (active) setError(loadError.message || 'Unable to load your dashboard.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadDashboard()
    return () => {
      active = false
    }
  }, [token])

  const stats = dashboard.stats

  return (
    <section className="dashboard-page">
      <header>
        <h1>Dashboard</h1>
        <p>Welcome back{userName ? `, ${userName}` : ''}. Here is your job search at a glance.</p>
      </header>

      {isLoading && <p role="status">Loading dashboard...</p>}
      {error && <p role="alert">{error}</p>}

      {!isLoading && !error && stats && (
        <>
          <section aria-label="Application statistics" className="statistics-grid">
            <article><h2>Total applications</h2><p>{stats.totalApplications}</p></article>
            <article><h2>Applied</h2><p>{stats.applied}</p></article>
            <article><h2>Interviews</h2><p>{stats.interviews}</p></article>
            <article><h2>Offers</h2><p>{stats.offers}</p></article>
            <article><h2>Selected</h2><p>{stats.selected}</p></article>
            <article><h2>Rejected</h2><p>{stats.rejected}</p></article>
          </section>

          <section aria-labelledby="recent-applications-heading">
            <h2 id="recent-applications-heading">Recent applications</h2>
            <ApplicationList
              applications={dashboard.applications.slice(0, 5)}
              emptyMessage="No applications yet. Add your first application to get started."
              onNavigate={onNavigate}
            />
          </section>
        </>
      )}
    </section>
  )
}

export default DashboardPage
