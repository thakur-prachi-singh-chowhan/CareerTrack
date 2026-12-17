import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ApiError, applicationsApi } from './api.js'

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function mockFetch(t, implementation) {
  const originalFetch = globalThis.fetch
  globalThis.fetch = implementation
  t.after(() => {
    globalThis.fetch = originalFetch
  })
}

test('application list sends search and status filters with the bearer token', async (t) => {
  let requestUrl
  let requestOptions
  mockFetch(t, async (url, options) => {
    requestUrl = url
    requestOptions = options
    return jsonResponse({ count: 0, applications: [] })
  })

  await applicationsApi.list('test-token', {
    search: 'Acme & Sons',
    status: 'Interview',
  })

  const url = new URL(requestUrl)
  assert.equal(url.pathname, '/api/applications')
  assert.equal(url.searchParams.get('search'), 'Acme & Sons')
  assert.equal(url.searchParams.get('status'), 'Interview')
  assert.equal(requestOptions.headers.get('Authorization'), 'Bearer test-token')
})

test('application create, update, and delete use their API contracts', async (t) => {
  const requests = []
  mockFetch(t, async (url, options) => {
    requests.push({ url, options })
    return jsonResponse({ message: 'ok', application: { _id: 'app-id' } })
  })

  const application = { company: 'Acme', role: 'Engineer' }
  await applicationsApi.create('test-token', application)
  await applicationsApi.update('test-token', 'app-id', { status: 'Offer' })
  await applicationsApi.remove('test-token', 'app-id')

  assert.deepEqual(
    requests.map(({ options }) => options.method),
    ['POST', 'PUT', 'DELETE'],
  )
  assert.equal(requests[0].url, 'http://localhost:5000/api/applications')
  assert.equal(requests[1].url, 'http://localhost:5000/api/applications/app-id')
  assert.equal(requests[2].url, 'http://localhost:5000/api/applications/app-id')
  assert.deepEqual(JSON.parse(requests[0].options.body), application)
  assert.deepEqual(JSON.parse(requests[1].options.body), { status: 'Offer' })
  assert.equal(requests[2].options.body, undefined)
  assert.ok(requests.every(({ options }) =>
    options.headers.get('Authorization') === 'Bearer test-token'))
})

test('application API errors preserve the server message and status', async (t) => {
  mockFetch(t, async () => jsonResponse({ message: 'Login required' }, 401))

  await assert.rejects(
    applicationsApi.list('expired-token'),
    (error) => error instanceof ApiError
      && error.status === 401
      && error.message === 'Login required',
  )
})
