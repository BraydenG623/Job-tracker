import './Landing.css'

export default function Landing({ onLogin, onRegister }) {
  function open(mode) {
    if (mode === 'login') {
      onLogin?.() ?? (window.location.hash = '#login')
    } else {
      onRegister?.() ?? (window.location.hash = '#register')
    }
  }
  return (
    <main className="landing">
      <h1 className="landing-title">Track Your Job Applications</h1>
      <p className="landing-subtitle">Add, update, and filter applications in one simple place.</p>
      <div className="landing-actions">
        <button className="button" onClick={() => open('register')}>Get Started</button>
        <button className="button" onClick={() => open('login')}>I already have an account</button>
      </div>
    </main>
  )
}
