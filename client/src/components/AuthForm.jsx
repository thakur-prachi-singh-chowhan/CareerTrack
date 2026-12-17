import { useState } from 'react'

function AuthForm({ mode, error, onSubmit, switchLink }) {
  const isRegister = mode === 'register'
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      await onSubmit(values)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section aria-labelledby="auth-heading">
      <h1 id="auth-heading">{isRegister ? 'Create your account' : 'Sign in'}</h1>
      <form onSubmit={handleSubmit}>
        {isRegister && (
          <label>
            Name
            <input
              autoComplete="name"
              maxLength={100}
              name="name"
              onChange={updateField}
              required
              value={values.name}
            />
          </label>
        )}
        <label>
          Email
          <input
            autoComplete="email"
            name="email"
            onChange={updateField}
            required
            type="email"
            value={values.email}
          />
        </label>
        <label>
          Password
          <input
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            minLength={isRegister ? 8 : undefined}
            name="password"
            onChange={updateField}
            required
            type="password"
            value={values.password}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button disabled={isSubmitting} type="submit">
          {isSubmitting
            ? 'Please wait...'
            : isRegister
              ? 'Create account'
              : 'Sign in'}
        </button>
      </form>
      <p>{switchLink}</p>
    </section>
  )
}

export default AuthForm
