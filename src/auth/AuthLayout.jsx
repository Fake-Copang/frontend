import logo from '../room/assets/coupang-logo.png'
import './auth.css'

export default function AuthLayout({ title, children }) {
  return (
    <div className="auth-page">
      <header className="auth-header">
        <img src={logo} alt="fakecoupang" />
      </header>
      <main className="auth-main">
        <section className="auth-panel" aria-labelledby="auth-title">
          <h1 id="auth-title" className="auth-title">{title}</h1>
          {children}
        </section>
      </main>
    </div>
  )
}