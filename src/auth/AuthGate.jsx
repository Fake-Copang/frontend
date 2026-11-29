import { useEffect, useState } from 'react'
import { useAuthStore } from './useAuthStore'
import LoginPage from './LoginPage'
import SignupPage from './SignupPage'
import './auth.css'

export default function AuthGate({ children }) {
  const user = useAuthStore((s) => s.user)
  const status = useAuthStore((s) => s.status)
  const restore = useAuthStore((s) => s.restore)
  const [page, setPage] = useState('login')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    restore()
  }, [restore])

  if (status !== 'ready') return <div className="auth-page auth-page--center">불러오는 중…</div>
  if (user) return children

  if (page === 'signup') {
    return (
      <SignupPage
        onLogin={() => {
          setNotice('')
          setPage('login')
        }}
        onDone={() => {
          setNotice('회원가입이 완료됐어요. 로그인해 주세요')
          setPage('login')
        }}
      />
    )
  }

  return (
    <LoginPage
      notice={notice}
      onSignup={() => {
        setNotice('')
        setPage('signup')
      }}
    />
  )
}