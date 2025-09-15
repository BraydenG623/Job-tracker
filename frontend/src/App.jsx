import './App.css'
import { useEffect, useState } from 'react'
import Home from './components/Home'
import Header from './components/Header'
import Landing from './components/Landing'
import { auth } from './api'

export default function App() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let mounted = true
    auth.me().then((u) => { if (mounted) setUser(u) }).finally(() => { if (mounted) setChecking(false) })
    return () => { mounted = false }
  }, [])

  async function logout() {
    await auth.logout().catch(() => {})
    setUser(null)
  }

  if (checking) return <div style={{ padding: 20 }}>Loading…</div>

  return (
    <>
      <Header user={user} onAuth={setUser} onLogout={logout} />
      {user ? (
        <Home />
      ) : (
        <Landing />
      )}
    </>
  )
}
