import assert from 'node:assert/strict'
import { test } from 'node:test'
import { registerAndLogin } from './authService.js'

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

test('registration completes by logging in with the submitted credentials', async (t) => {
  const requests = []
  mockFetch(t, async (url, options) => {
    requests.push({ url, options })
    if (url.endsWith('/auth/register')) {
      return jsonResponse({ message: 'Registration successful' }, 201)
    }
    return jsonResponse({
      token: 'signed-token',
      user: { id: 'user-id', name: 'Taylor', email: 'taylor@example.com' },
    })
  })

  const credentials = {
    name: 'Taylor',
    email: 'taylor@example.com',
    password: 'a-secure-password',
  }
  const session = await registerAndLogin(credentials)

  assert.equal(session.token, 'signed-token')
  assert.deepEqual(
    requests.map(({ url }) => new URL(url).pathname),
    ['/api/auth/register', '/api/auth/login'],
  )
  assert.deepEqual(JSON.parse(requests[0].options.body), credentials)
  assert.deepEqual(JSON.parse(requests[1].options.body), {
    email: credentials.email,
    password: credentials.password,
  })
})

test('failed registration does not issue a login request', async (t) => {
  let requestCount = 0
  mockFetch(t, async () => {
    requestCount += 1
    return jsonResponse({ message: 'Email already registered' }, 409)
  })

  await assert.rejects(
    registerAndLogin({
      name: 'Taylor',
      email: 'taylor@example.com',
      password: 'a-secure-password',
    }),
    (error) => error.status === 409
      && error.message === 'Email already registered',
  )
  assert.equal(requestCount, 1)
})
