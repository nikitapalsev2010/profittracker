import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  handleYandexCallback, isYandexConfigured, loadUser, saveUser,
  startYandexLogin, type YandexUser,
} from '../lib/yandexAuth'
import { recordSignIn } from '../lib/supabase'

type Status = 'idle' | 'loading' | 'error'

type AuthContextValue = {
  user: YandexUser | null
  status: Status
  error: string | null
  configured: boolean
  modalOpen: boolean
  openModal: () => void
  closeModal: () => void
  login: () => void
  logout: () => void
  updateAvatar: (url: string) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

// StrictMode в dev вызывает эффекты дважды — обрабатываем возврат из OAuth один раз.
let callbackHandled = false

const message = (e: unknown) => e instanceof Error ? e.message : 'Неизвестная ошибка'
const SIGNIN_FLAG = 'pt_signin_recorded'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<YandexUser | null>(() => loadUser())
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const configured = isYandexConfigured()

  useEffect(() => {
    if (callbackHandled) return
    const params = new URLSearchParams(window.location.search)
    if (!params.has('code') && !params.has('error')) {
      // Профиль мог сохраниться в браузере ещё до подключения Supabase —
      // записываем его в базу один раз при открытии приложения в новой вкладке.
      const saved = loadUser()
      if (saved && !sessionStorage.getItem(SIGNIN_FLAG)) {
        sessionStorage.setItem(SIGNIN_FLAG, '1')
        void recordSignIn(saved).catch(() => {})
      }
      return
    }
    callbackHandled = true
    setStatus('loading')
    handleYandexCallback()
      .then(u => {
        if (u) {
          setUser(u)
          sessionStorage.setItem(SIGNIN_FLAG, '1')
          // Запись в Supabase — побочная задача: её ошибка не должна блокировать вход.
          void recordSignIn(u).catch(() => {})
        }
        setStatus('idle')
      })
      .catch(e => {
        setError(message(e))
        setStatus('error')
        setModalOpen(true)
      })
  }, [])

  const login = () => {
    if (!configured) { setModalOpen(true); return }
    setError(null)
    setStatus('loading')
    startYandexLogin().catch(e => {
      setError(message(e))
      setStatus('error')
      setModalOpen(true)
    })
  }

  const logout = () => {
    saveUser(null)
    setUser(null)
    setError(null)
    setStatus('idle')
    sessionStorage.removeItem(SIGNIN_FLAG)
  }

  const updateAvatar = (url: string) => {
    setUser(prev => {
      if (!prev) return prev
      const next = { ...prev, avatar: url }
      saveUser(next)
      return next
    })
  }

  return (
    <AuthContext.Provider value={{
      user, status, error, configured, modalOpen,
      openModal: () => setModalOpen(true),
      closeModal: () => { setModalOpen(false); setError(null) },
      login, logout, updateAvatar,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
