import { useEffect, useState } from 'react'
import { applicationsApi } from '../lib/api'

function formatDate(value) {
  if (!value) return 'Not set'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Not set' : date.toLocaleDateString()
}

function ApplicationDetailPage({ id, onNavigate, token }) {
  const [application, setApplication] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function loadApplication() {
      try {
        const response = await applicationsApi.list(token)
        if (!Array.isArray(response?.applications)) {
          throw new Error('The server returned an invalid applications response.')
        }
        const result = response.applications.find((item) => String(item._id) === id)
        if (!result) throw new Error('Application not found.')
        if (active) setApplication(result)
      } catch (loadError) {
        if (active) setError(loadError.message || 'Unable to load this application.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadApplication()
    return () => {
      active = false
    }
  }, [id, token])

  async function deleteApplication() {
    if (!window.confirm(`Delete the application for ${application.company}?`)) return

    setIsDeleting(true)
    setError('')
    try {
      await applicationsApi.remove(token, id)
      onNavigate('/applications')
    } catch (deleteError) {
      setError(deleteError.message || 'Unable to delete this application.')
      setIsDeleting(false)
    }
  }

  if (isLoading) return <p role="status">Loading application...</p>
  if (error && !application) {
    return (
      <section>
        <p role="alert">{error}</p>
        <button onClick={() => onNavigate('/applications')} type="button">
          Back to applications
        </button>
      </section>
    )
  }

  return (
    <article className="application-detail">
      <header>
        <h1>{application.company}</h1>
        <p>{application.role}</p>
      </header>
      {error && <p role="alert">{error}</p>}
      <dl>
        <div><dt>Location</dt><dd>{application.location || 'Not specified'}</dd></div>
        <div><dt>Status</dt><dd>{application.status}</dd></div>
        <div><dt>Application date</dt><dd>{formatDate(application.applicationDate)}</dd></div>
        <div><dt>Deadline</dt><dd>{formatDate(application.deadline)}</dd></div>
        <div><dt>Notes</dt><dd>{application.notes || 'No notes'}</dd></div>
      </dl>
      <div>
        <button
          onClick={() => onNavigate(`/applications/${encodeURIComponent(id)}/edit`)}
          type="button"
        >
          Edit
        </button>
        <button disabled={isDeleting} onClick={deleteApplication} type="button">
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
        <button onClick={() => onNavigate('/applications')} type="button">
          Back to applications
        </button>
      </div>
    </article>
  )
}

export default ApplicationDetailPage
