import { useState } from 'react'
import { Building2 } from 'lucide-react'
import { DEMO_CREDENTIALS, isValidDemoCredentials } from '../demoAuth.js'

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (!isValidDemoCredentials(username, password)) {
      setError('Username or password is incorrect.')
      return
    }
    setError('')
    onLogin()
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand">
          <span className="login-brand-mark"><Building2 size={22} aria-hidden="true" /></span>
          <span>
            <strong>AI WORK</strong>
            <small>Real Estate CRM</small>
          </span>
        </div>

        <div className="login-heading">
          <h1 id="login-title">Welcome back</h1>
          <p>Sign in to open your dashboard.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Username
            <input
              autoComplete="username"
              name="username"
              required
              value={username}
              onChange={(event) => {
                setUsername(event.target.value)
                setError('')
              }}
            />
          </label>
          <label>
            Password
            <input
              autoComplete="current-password"
              name="password"
              required
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setError('')
              }}
            />
          </label>
          {error && <p className="login-error" role="alert">{error}</p>}
          <button className="login-submit" type="submit">Sign in</button>
        </form>

        <p className="login-notice">
          Demo only. These credentials are included in the frontend and do not secure production data.
        </p>
      </section>
    </main>
  )
}
