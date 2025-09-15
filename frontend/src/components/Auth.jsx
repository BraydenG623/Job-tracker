import { useEffect, useState } from 'react'
import { auth } from '../api'
import './Auth.css'

export default function Auth({ onAuth, onClose, initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode) // 'login' | 'register'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { setError('') }, [mode])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const user = mode === 'login'
        ? await auth.login(email, password)
        : await auth.register(email, password)
      onAuth(user)
    } catch (err) {
      setError(err?.message || 'Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-card" onClick={(e) => e.stopPropagation()}>
        <button className="auth-close" onClick={onClose} aria-label="Close">×</button>
        <div className="auth-tabs">
          <button className={mode==='login' ? 'tab active' : 'tab'} onClick={() => setMode('login')}>Login</button>
          <button className={mode==='register' ? 'tab active' : 'tab'} onClick={() => setMode('register')}>Register</button>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <input
            className="input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <div className="auth-error">{error}</div>}
          <button className="button" type="submit" disabled={loading}>
            {loading ? 'Please wait…' : (mode === 'login' ? 'Login' : 'Create account')}
          </button>
        </form>
      </div>
    </div>
  )
}
