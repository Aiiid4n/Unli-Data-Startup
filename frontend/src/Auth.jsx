import { useState } from 'react'
import './Auth.css'

function Auth({ initialMode = 'login', onBack }) {
  const [mode, setMode] = useState(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const isSignup = mode === 'signup'

  const resetMessages = () => {
    setError('')
    setSuccess('')
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    resetMessages()
    setName('')
    setEmail('')
    setPassword('')
    setConfirmPassword('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    resetMessages()

    if (isSignup && !name.trim()) {
      setError('Please enter your name.')
      return
    }

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.')
      return
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    if (isSignup) {
      if (password !== confirmPassword) {
        setError('Passwords do not match.')
        return
      }

      console.log('Sign up attempt:', { name, email, password })
      setSuccess('Account created successfully!')
      return
    }

    console.log('Login attempt:', { email, password })
    setSuccess('Logged in successfully!')
  }

  return (
    <main className="login-page">
      <form className="login-form" onSubmit={handleSubmit}>
        <button type="button" className="back-home" onClick={onBack}>
          ← Back to home
        </button>

        <h1>{isSignup ? 'Sign up' : 'Sign in'}</h1>
        <p className="subtitle">
          {isSignup
            ? 'Create an account to get started'
            : 'Enter your credentials to continue'}
        </p>

        {isSignup && (
          <>
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Doe"
              autoComplete="name"
            />
          </>
        )}

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete={isSignup ? 'new-password' : 'current-password'}
        />

        {isSignup && (
          <>
            <label htmlFor="confirmPassword">Confirm password</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </>
        )}

        {error && <p className="message error">{error}</p>}
        {success && <p className="message success">{success}</p>}

        <button type="submit" className="submit-btn">
          {isSignup ? 'Create account' : 'Sign in'}
        </button>

        <p className="switch-mode">
          {isSignup ? (
            <>
              Already have an account?{' '}
              <button type="button" className="link-btn" onClick={() => switchMode('login')}>
                Sign in
              </button>
            </>
          ) : (
            <>
              Don&apos;t have an account?{' '}
              <button type="button" className="link-btn" onClick={() => switchMode('signup')}>
                Sign up
              </button>
            </>
          )}
        </p>
      </form>
    </main>
  )
}

export default Auth
