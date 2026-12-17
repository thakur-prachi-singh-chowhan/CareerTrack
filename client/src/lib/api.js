const API_BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

async function request(path, { token, body, headers, ...options } = {}) {
  const requestHeaders = new Headers(headers)

  if (body !== undefined) {
    requestHeaders.set('Content-Type', 'application/json')
  }

  if (token) {
    requestHeaders.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  const responseText = await response.text()
  let data = null

  if (responseText) {
    try {
      data = JSON.parse(responseText)
    } catch {
      if (response.ok) {
        throw new ApiError('The server returned an invalid response.', response.status)
      }
    }
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed with status ${response.status}.`,
      response.status,
      data,
    )
  }

  return data
}

function queryString(params) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, value)
    }
  })
  const serialized = query.toString()
  return serialized ? `?${serialized}` : ''
}

export const authApi = {
  register: (credentials) =>
    request('/auth/register', { method: 'POST', body: credentials }),
  login: (credentials) =>
    request('/auth/login', { method: 'POST', body: credentials }),
}

export const applicationsApi = {
  list: (token, filters = {}) =>
    request(`/applications${queryString(filters)}`, { token }),
  stats: (token) => request('/applications/stats', { token }),
  create: (token, application) =>
    request('/applications', { method: 'POST', token, body: application }),
  update: (token, id, updates) =>
    request(`/applications/${encodeURIComponent(id)}`, {
      method: 'PUT',
      token,
      body: updates,
    }),
  remove: (token, id) =>
    request(`/applications/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      token,
    }),
}
