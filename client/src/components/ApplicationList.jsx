function formatDate(value) {
  if (!value) return 'Not set'

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Not set' : date.toLocaleDateString()
}

function ApplicationList({ applications, emptyMessage, onNavigate }) {
  if (applications.length === 0) {
    return <p>{emptyMessage}</p>
  }

  return (
    <ul className="application-list">
      {applications.map((application) => (
        <li className="application-list-item" key={application._id}>
          <article>
            <div>
              <h2>{application.company}</h2>
              <p>{application.role}</p>
              <p>{application.location || 'Location not specified'}</p>
              <a
                href={`/applications/${encodeURIComponent(application._id)}`}
                onClick={(event) => {
                  event.preventDefault()
                  onNavigate(`/applications/${encodeURIComponent(application._id)}`)
                }}
              >
                View application
              </a>
            </div>
            <dl>
              <div>
                <dt>Status</dt>
                <dd>{application.status}</dd>
              </div>
              <div>
                <dt>Applied</dt>
                <dd>{formatDate(application.applicationDate)}</dd>
              </div>
              <div>
                <dt>Deadline</dt>
                <dd>{formatDate(application.deadline)}</dd>
              </div>
            </dl>
          </article>
        </li>
      ))}
    </ul>
  )
}

export default ApplicationList
