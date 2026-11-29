import { create } from 'zustand'
import { fetchMe, login as apiLogin, logout as apiLogout } from './api/authApi'

export const useAuthStore = create((set) => ({
  user: null,
  status: 'idle',

  restore: async () => {
    set({ status: 'checking' })
    try {
      const user = await fetchMe()
      set({ user, status: 'ready' })
    } catch {
      set({ user: null, status: 'ready' })
    }
  },

  login: async (loginId, password) => {
    const user = await apiLogin(loginId, password)
    set({ user })
    return user
  },

  logout: async () => {
    await apiLogout()
    set({ user: null })
  },
}))