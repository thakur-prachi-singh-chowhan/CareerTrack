import { authApi } from '../lib/api.js'

export async function registerAndLogin(credentials) {
  await authApi.register(credentials)
  return authApi.login({
    email: credentials.email,
    password: credentials.password,
  })
}
