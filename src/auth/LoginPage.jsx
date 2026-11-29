import { useState } from 'react'
import AuthLayout from './AuthLayout'
import { useAuthStore } from './useAuthStore'

export default function LoginPage({ notice, onSignup }) {
  const login = useAuthStore((s) => s.login)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('이메일과 비밀번호를 입력해 주세요')
      return
    }
    setPending(true)
    setError('')
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(err.message)
      setPending(false)
    }
  }

  return (
    <AuthLayout title="로그인">
      {notice && (
        <p className="auth-notice" role="status">
          {notice}
        </p>
      )}
      <form className="auth-form" onSubmit={submit} noValidate>
        <label className="auth-field">
          <span>이메일</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
            aria-invalid={Boolean(error)}
          />
        </label>
        <label className="auth-field">
          <span>비밀번호</span>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setError('')
            }}
            aria-invalid={Boolean(error)}
          />
        </label>
        <p className="auth-error" role="alert">
          {error}
        </p>
        <button type="submit" className="auth-btn auth-btn--primary" disabled={pending}>
          {pending ? '확인 중…' : '로그인'}
        </button>
      </form>
      <div className="auth-switch">
        <span>아직 회원이 아니신가요?</span>
        <button type="button" className="auth-link" onClick={onSignup}>
          회원가입
        </button>
      </div>
    </AuthLayout>
  )
}