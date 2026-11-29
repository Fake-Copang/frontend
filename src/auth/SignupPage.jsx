import { useState } from 'react'
import AuthLayout from './AuthLayout'
import { AUTH_MESSAGE, checkEmail, signup } from './api/authApi'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const EMAIL_MESSAGE = {
  available: '사용할 수 있는 이메일입니다',
  taken: AUTH_MESSAGE.DUPLICATE_EMAIL,
  error: '중복확인을 하지 못했어요. 다시 시도해 주세요',
}

export default function SignupPage({ onLogin, onDone }) {
  const [email, setEmail] = useState('')
  const [nickname, setNickname] = useState('')
  const [password, setPassword] = useState('')
  const [emailCheck, setEmailCheck] = useState({ status: 'idle', checked: '' })
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const trimmedEmail = email.trim()
  const emailConfirmed = emailCheck.status === 'available' && emailCheck.checked === trimmedEmail

  const runCheck = async () => {
    if (!trimmedEmail) return setError('이메일을 입력해 주세요')
    if (!EMAIL_PATTERN.test(trimmedEmail)) return setError('이메일 형식이 올바르지 않습니다')
    setError('')
    setEmailCheck({ status: 'checking', checked: trimmedEmail })
    try {
      const { available } = await checkEmail(trimmedEmail)
      setEmailCheck({ status: available ? 'available' : 'taken', checked: trimmedEmail })
    } catch {
      setEmailCheck({ status: 'error', checked: trimmedEmail })
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!trimmedEmail) return setError('이메일을 입력해 주세요')
    if (!emailConfirmed) return setError('이메일 중복확인을 해 주세요')
    if (!nickname.trim()) return setError('닉네임을 입력해 주세요')
    if (!password) return setError('비밀번호를 입력해 주세요')
    setPending(true)
    setError('')
    try {
      await signup({ email: trimmedEmail, password, nickname: nickname.trim() })
      onDone()
    } catch (err) {
      if (err.code === 'DUPLICATE_EMAIL') setEmailCheck({ status: 'taken', checked: trimmedEmail })
      setError(err.message)
      setPending(false)
    }
  }

  const emailMessage = EMAIL_MESSAGE[emailCheck.status]
  const emailTone = emailCheck.status === 'available' ? 'auth-hint--ok' : 'auth-hint--warn'
  const clearError = () => setError('')

  return (
    <AuthLayout title="회원가입">
      <form className="auth-form" onSubmit={submit} noValidate>
        <div className="auth-field">
          <label htmlFor="signup-email">이메일</label>
          <div className="auth-row">
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setEmailCheck({ status: 'idle', checked: '' })
                clearError()
              }}
              aria-describedby="signup-email-hint"
            />
            <button
              type="button"
              className="auth-btn auth-btn--outline"
              onClick={runCheck}
              disabled={emailCheck.status === 'checking'}
            >
              {emailCheck.status === 'checking' ? '확인 중…' : '중복확인'}
            </button>
          </div>
          <p id="signup-email-hint" className={`auth-hint ${emailMessage ? emailTone : ''}`} role="status">
            {emailMessage ?? ''}
          </p>
        </div>
        <label className="auth-field">
          <span>닉네임</span>
          <input
            name="nickname"
            autoComplete="nickname"
            maxLength={50}
            value={nickname}
            onChange={(e) => {
              setNickname(e.target.value)
              clearError()
            }}
          />
        </label>
        <label className="auth-field">
          <span>비밀번호</span>
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              clearError()
            }}
          />
        </label>
        <p className="auth-error" role="alert">
          {error}
        </p>
        <button type="submit" className="auth-btn auth-btn--primary" disabled={pending}>
          {pending ? '가입하는 중…' : '회원가입'}
        </button>
      </form>
      <div className="auth-switch">
        <span>이미 계정이 있으신가요?</span>
        <button type="button" className="auth-link" onClick={onLogin}>
          로그인
        </button>
      </div>
    </AuthLayout>
  )
}