import { useEffect, useState, type FormEvent } from 'react'
import { useAuthStore } from '../store/authStore'

export function AuthModal() {
  const authOpen = useAuthStore((s) => s.authOpen)
  const authMode = useAuthStore((s) => s.authMode)
  const authError = useAuthStore((s) => s.authError)
  const authBusy = useAuthStore((s) => s.authBusy)
  const closeAuth = useAuthStore((s) => s.closeAuth)
  const setAuthMode = useAuthStore((s) => s.setAuthMode)
  const signUp = useAuthStore((s) => s.signUp)
  const logIn = useAuthStore((s) => s.logIn)
  const resetPassword = useAuthStore((s) => s.resetPassword)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  useEffect(() => {
    if (!authOpen) {
      setUsername('')
      setPassword('')
    }
  }, [authOpen])

  useEffect(() => {
    if (!authOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAuth()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [authOpen, closeAuth])

  if (!authOpen) return null

  const isSignup = authMode === 'signup'
  const isReset = authMode === 'reset'
  const title = isSignup ? 'Create an account' : isReset ? 'Reset password' : 'Welcome back'
  const blurb = isSignup
    ? 'Sign up to unlock game modes, buy packs, and collect characters.'
    : isReset
      ? 'Local accounts only — enter your username and choose a new password (6+ characters).'
      : 'Log in to open games and the shop.'

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (isSignup) await signUp(username, password)
    else if (isReset) await resetPassword(username, password)
    else await logIn(username, password)
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={closeAuth}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={closeAuth} aria-label="Close">
          ×
        </button>
        <p className="eyebrow">{isSignup ? 'sign up' : isReset ? 'reset' : 'log in'}</p>
        <h2 id="auth-title">{title}</h2>
        <p className="modal-blurb">{blurb}</p>

        <form className="form-stack" onSubmit={onSubmit}>
          <label>
            Username
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoFocus
              maxLength={20}
              spellCheck={false}
              placeholder="sidd"
            />
          </label>
          <label>
            {isReset ? 'New password' : 'Password'}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isSignup || isReset ? 'new-password' : 'current-password'}
              maxLength={72}
            />
          </label>

          {authError ? <p className="error">{authError}</p> : null}

          <button type="submit" className="btn btn-primary" disabled={authBusy}>
            {authBusy
              ? 'Working…'
              : isSignup
                ? 'Create account'
                : isReset
                  ? 'Save new password'
                  : 'Log in'}
          </button>
        </form>

        <p className="auth-switch">
          {isReset ? (
            <>
              Remember it?{' '}
              <button type="button" className="text-btn inline" onClick={() => setAuthMode('login')}>
                Log in
              </button>
            </>
          ) : isSignup ? (
            <>
              Already have an account?{' '}
              <button type="button" className="text-btn inline" onClick={() => setAuthMode('login')}>
                Log in
              </button>
            </>
          ) : (
            <>
              New here?{' '}
              <button
                type="button"
                className="text-btn inline"
                onClick={() => setAuthMode('signup')}
              >
                Sign up
              </button>
              {' · '}
              <button type="button" className="text-btn inline" onClick={() => setAuthMode('reset')}>
                Forgot password
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  )
}
