import { getCsrf, resetCsrf } from '../../shop/api/http'

const API_URL = import.meta.env.VITE_API_URL
const USE_API = Boolean(API_URL) && import.meta.env.VITE_USE_AUTH_API === 'true'
const USERS_KEY = 'mock-auth-users-v2'
const SESSION_KEY = 'mock-auth-session-v2'
const SEED_USERS = [{ id: 1, email: 'test@test.com', password: 'test1234', nickname: '테스트', role: 'DEVELOPER' }]

export const AUTH_MESSAGE = {
  USER_NOT_FOUND: '존재하지 않는 이메일입니다',
  INVALID_PASSWORD: '이메일이나 비밀번호가 올바르지 않습니다',
  DUPLICATE_EMAIL: '이미 가입된 이메일입니다',
  UNKNOWN: '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요',
}

export class AuthError extends Error {
  constructor(message, { status, code } = {}) {
    super(message)
    this.status = status
    this.code = code
  }
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const publicUser = ({ id, email, nickname, role = 'USER' }) => ({ id, email, nickname, role })

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    return
  }
}

const mockUsers = () => readJson(USERS_KEY, SEED_USERS)
const sameEmail = (a, b) => a.toLowerCase() === b.toLowerCase()

function codeFromStatus(status) {
  if (status === 404) return 'USER_NOT_FOUND'
  if (status === 401) return 'INVALID_PASSWORD'
  if (status === 409) return 'DUPLICATE_EMAIL'
  return 'UNKNOWN'
}

async function send(path, method, body) {
  const headers = { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' }
  if (method !== 'GET') {
    const csrf = await getCsrf()
    if (csrf) headers[csrf.headerName] = csrf.token
  }
  return fetch(`${API_URL}${path}`, {
    method,
    credentials: 'include',
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
}

async function request(path, { method = 'GET', body } = {}) {
  let res = await send(path, method, body)
  if (res.status === 403 && method !== 'GET') {
    resetCsrf()
    res = await send(path, method, body)
  }
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const code = data?.code ?? (data ? codeFromStatus(res.status) : 'UNKNOWN')
    throw new AuthError(AUTH_MESSAGE[code] ?? data?.message ?? AUTH_MESSAGE.UNKNOWN, { status: res.status, code })
  }
  return data
}

export async function login(email, password) {
  if (USE_API) {
    const user = await request('/auth/login', { method: 'POST', body: { email, password } })
    resetCsrf()
    return user
  }

  await wait(300)
  const user = mockUsers().find((u) => sameEmail(u.email, email))
  if (!user) throw new AuthError(AUTH_MESSAGE.USER_NOT_FOUND, { status: 404, code: 'USER_NOT_FOUND' })
  if (user.password !== password) throw new AuthError(AUTH_MESSAGE.INVALID_PASSWORD, { status: 401, code: 'INVALID_PASSWORD' })
  writeJson(SESSION_KEY, publicUser(user))
  return publicUser(user)
}

export async function checkEmail(email) {
  if (USE_API) return request(`/auth/check-email?email=${encodeURIComponent(email)}`)
  await wait(250)
  return { available: !mockUsers().some((u) => sameEmail(u.email, email)) }
}

export async function signup({ email, password, nickname }) {
  if (USE_API) return request('/auth/signup', { method: 'POST', body: { email, password, nickname } })
  await wait(300)
  const users = mockUsers()
  if (users.some((u) => sameEmail(u.email, email))) {
    throw new AuthError(AUTH_MESSAGE.DUPLICATE_EMAIL, { status: 409, code: 'DUPLICATE_EMAIL' })
  }
  const user = { id: Math.max(0, ...users.map((u) => u.id)) + 1, email, password, nickname }
  writeJson(USERS_KEY, [...users, user])
  return publicUser(user)
}

export async function fetchMe() {
  if (USE_API) {
    try {
      return await request('/auth/me')
    } catch (e) {
      if (e.status === 401 || e.status === 403) return null
      throw e
    }
  }
  return readJson(SESSION_KEY, null)
}

export async function logout() {
  if (USE_API) {
    await request('/auth/logout', { method: 'POST' })
    resetCsrf()
    return
  }
  writeJson(SESSION_KEY, null)
}