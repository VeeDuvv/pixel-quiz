import { create } from 'zustand'
import {
  loadSession,
  logIn as authLogIn,
  logOut as authLogOut,
  resetPassword as authResetPassword,
  signUp as authSignUp,
  type SessionUser,
} from '../lib/auth'
import { useInventoryStore } from './inventoryStore'

export type AuthMode = 'login' | 'signup' | 'reset'

interface AuthStore {
  user: SessionUser | null
  authOpen: boolean
  authMode: AuthMode
  authError: string | null
  authBusy: boolean
  openAuth: (mode?: AuthMode) => void
  closeAuth: () => void
  setAuthMode: (mode: AuthMode) => void
  signUp: (username: string, password: string) => Promise<boolean>
  logIn: (username: string, password: string) => Promise<boolean>
  resetPassword: (username: string, password: string) => Promise<boolean>
  logOut: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: loadSession(),
  authOpen: false,
  authMode: 'login',
  authError: null,
  authBusy: false,

  openAuth: (mode = 'login') =>
    set({ authOpen: true, authMode: mode, authError: null }),

  closeAuth: () => set({ authOpen: false, authError: null, authBusy: false }),

  setAuthMode: (mode) => set({ authMode: mode, authError: null }),

  signUp: async (username, password) => {
    set({ authBusy: true, authError: null })
    const result = await authSignUp(username, password)
    if (!result.ok) {
      set({ authBusy: false, authError: result.error })
      return false
    }
    useInventoryStore.getState().hydrate(result.user.id)
    set({ user: result.user, authBusy: false, authOpen: false, authError: null })
    return true
  },

  logIn: async (username, password) => {
    set({ authBusy: true, authError: null })
    const result = await authLogIn(username, password)
    if (!result.ok) {
      set({ authBusy: false, authError: result.error })
      return false
    }
    useInventoryStore.getState().hydrate(result.user.id)
    set({ user: result.user, authBusy: false, authOpen: false, authError: null })
    return true
  },

  resetPassword: async (username, password) => {
    set({ authBusy: true, authError: null })
    const result = await authResetPassword(username, password)
    if (!result.ok) {
      set({ authBusy: false, authError: result.error })
      return false
    }
    useInventoryStore.getState().hydrate(result.user.id)
    set({ user: result.user, authBusy: false, authOpen: false, authError: null })
    return true
  },

  logOut: () => {
    authLogOut()
    useInventoryStore.getState().hydrate(null)
    set({ user: null, authOpen: false, authError: null })
    void import('./gameStore').then(({ useGameStore }) => {
      const phase = useGameStore.getState().phase
      if (
        phase === 'host-setup' ||
        phase === 'host-lobby' ||
        phase === 'games' ||
        phase === 'shop' ||
        phase === 'create-pack' ||
        phase === 'solo-setup' ||
        phase === 'wheel'
      ) {
        useGameStore.getState().goHome()
      }
    })
  },
}))
