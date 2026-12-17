import { useEffect, useState } from 'react'
import { applicationsApi } from '../lib/api'
import ApplicationList from '../components/ApplicationList'

const statuses = ['Applied', 'Interview', 'Selected', 'Rejected', 'Offer']

function ApplicationsPage({ onNavigate, token }) {
  const [searchText, setSearchText] = useState('')
  const [statusText, setStatusText] = useState('')
  const [filters, setFilters] = useState({ search: '', status: '' })
  const [applications, setApplications] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadApplications() {
      setIsLoading(true)
      setError('')
      try {
        const response = await applicationsApi.list(token, filters)
        if (!Array.isArray(response?.applications)) {
          throw new Error('The server returned an invalid applications response.')
        }
        if (active) setApplications(response.applications)
      } catch (loadError) {
        if (active) setError(loadError.message || 'Unable to load applications.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadApplications()
    return () => {
      active = false
    }
  }, [filters, token])

  function applyFilters(event) {
    event.preventDefault()
    setFilters({ search: searchText.trim(), status: statusText })
  }

  function resetFilters() {
    setSearchText('')
    setStatusText('')
    setFilters({ search: '', status: '' })
  }

  return (
    <section className="applications-page">
      <header>
        <h1>Applications</h1>
        <p>Search and filter the jobs you are tracking.</p>
        <a
          href="/applications/new"
          onClick={(event) => {
            event.preventDefault()
            onNavigate('/applications/new')
          }}
        >
          Add application
        </a>
      </header>

      <form className="application-filters" onSubmit={applyFilters}>
        <label>
          Search company or role
          <input
            maxLength={100}
            onChange={(event) => setSearchText(event.target.value)}
            value={searchText}
          />
        </label>
        <label>
          Filter by status
          <select onChange={(event) => setStatusText(event.target.value)} value={statusText}>
            <option value="">All statuses</option>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
        <button type="submit">Apply filters</button>
        <button onClick={resetFilters} type="button">Clear filters</button>
      </form>

      {isLoading && <p role="status">Loading applications...</p>}
      {error && <p role="alert">{error}</p>}
      {!isLoading && !error && (
        <ApplicationList
          applications={applications}
          emptyMessage={
            filters.search || filters.status
              ? 'No applications match these filters.'
              : 'No applications yet. Add your first application to get started.'
          }
          onNavigate={onNavigate}
        />
      )}
    </section>
  )
}

export default ApplicationsPage
