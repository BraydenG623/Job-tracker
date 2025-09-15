import { useEffect, useState } from 'react'
import Auth from './Auth'
import './Header.css'

export default function Header({ user, onAuth, onLogout }) {
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState('login')

  // Allow opening modal via hash (e.g., #login or #register)
  useEffect(() => {
    function handleHash() {
      const h = (window.location.hash || '').toLowerCase()
      if (h === '#login' || h === '#register') {
        setAuthMode(h.slice(1))
        setAuthOpen(true)
      }
    }
    handleHash()
    window.addEventListener('hashchange', handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [])

  return (
    <header className="header">
      <h1>Job Tracker</h1>
      <div className="header-actions">
        {user ? (
          <button className="button" onClick={onLogout}>Logout</button>
        ) : (
          <>
            <button className="button" onClick={() => { setAuthMode('login'); setAuthOpen(true) }}>Login</button>
            <button className="button" onClick={() => { setAuthMode('register'); setAuthOpen(true) }}>Register</button>
          </>
        )}
      </div>
      {authOpen && !user && (
        <Auth
          initialMode={authMode}
          onAuth={(u) => { onAuth?.(u); setAuthOpen(false); history.replaceState(null, '', ' ') }}
          onClose={() => { setAuthOpen(false); history.replaceState(null, '', ' ') }}
        />
      )}
    </header>
  )
}
