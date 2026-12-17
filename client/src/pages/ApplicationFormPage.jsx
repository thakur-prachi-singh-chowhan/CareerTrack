import { useEffect, useState } from 'react'
import { applicationsApi } from '../lib/api'

const statuses = ['Applied', 'Interview', 'Selected', 'Rejected', 'Offer']

function localDateValue(value = new Date()) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function toInputDate(value) {
  return value ? localDateValue(value) : ''
}

function ApplicationFormPage({ id, mode, onNavigate, token }) {
  const isEditing = mode === 'edit'
  const [values, setValues] = useState({
    company: '',
    role: '',
    location: '',
    applicationDate: localDateValue(),
    deadline: '',
    status: 'Applied',
    notes: '',
  })
  const [isLoading, setIsLoading] = useState(isEditing)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEditing) return undefined

    let active = true
    async function loadApplication() {
      try {
        const response = await applicationsApi.list(token)
        if (!Array.isArray(response?.applications)) {
          throw new Error('The server returned an invalid applications response.')
        }
        const application = response.applications.find(
          (item) => String(item._id) === id,
        )
        if (!application) {
          throw new Error('Application not found.')
        }
        if (active) {
          setValues({
            company: application.company ?? '',
            role: application.role ?? '',
            location: application.location ?? '',
            applicationDate: toInputDate(application.applicationDate),
            deadline: toInputDate(application.deadline),
            status: application.status ?? 'Applied',
            notes: application.notes ?? '',
          })
        }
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
  }, [id, isEditing, token])

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSaving(true)
    setError('')

    const application = {
      company: values.company.trim(),
      role: values.role.trim(),
      location: values.location.trim() || 'Not specified',
      applicationDate: values.applicationDate,
      status: values.status,
      notes: values.notes.trim(),
    }
    if (values.deadline) application.deadline = values.deadline

    try {
      const response = isEditing
        ? await applicationsApi.update(token, id, application)
        : await applicationsApi.create(token, application)
      if (!response?.application?._id) {
        throw new Error('The server did not return the saved application.')
      }
      onNavigate(`/applications/${encodeURIComponent(response.application._id)}`)
    } catch (saveError) {
      setError(saveError.message || 'Unable to save this application.')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) return <p role="status">Loading application...</p>

  return (
    <section className="application-form-page">
      <h1>{isEditing ? 'Edit application' : 'Add application'}</h1>
      {error && <p role="alert">{error}</p>}
      {!error || values.company ? (
        <form onSubmit={handleSubmit}>
          <label>
            Company
            <input
              maxLength={100}
              name="company"
              onChange={updateField}
              required
              value={values.company}
            />
          </label>
          <label>
            Role
            <input
              maxLength={100}
              name="role"
              onChange={updateField}
              required
              value={values.role}
            />
          </label>
          <label>
            Location
            <input
              maxLength={100}
              name="location"
              onChange={updateField}
              value={values.location}
            />
          </label>
          <label>
            Application date
            <input
              name="applicationDate"
              onChange={updateField}
              required
              type="date"
              value={values.applicationDate}
            />
          </label>
          <label>
            Deadline
            <input
              name="deadline"
              onChange={updateField}
              type="date"
              value={values.deadline}
            />
          </label>
          {isEditing && values.deadline && (
            <p>Leave the deadline unchanged to keep the current date; the current API does not support clearing it.</p>
          )}
          <label>
            Status
            <select name="status" onChange={updateField} value={values.status}>
              {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </label>
          <label>
            Notes
            <textarea
              maxLength={1000}
              name="notes"
              onChange={updateField}
              rows={5}
              value={values.notes}
            />
          </label>
          <button disabled={isSaving} type="submit">
            {isSaving ? 'Saving...' : isEditing ? 'Save changes' : 'Create application'}
          </button>
          <button onClick={() => onNavigate('/applications')} type="button">
            Cancel
          </button>
        </form>
      ) : (
        <button onClick={() => onNavigate('/applications')} type="button">
          Back to applications
        </button>
      )}
    </section>
  )
}

export default ApplicationFormPage
