import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, setUnauthorizedHandler, tokenStore } from '../lib/api'
import { disconnect } from '../lib/realtime'
import { useToast } from './Toast'
import { useI18n } from '../i18n'

const AuthContext = createContext(null)
const LANG_SESSION = 'fw_login_language'
function languageConfirmed() {
  try { return sessionStorage.getItem(LANG_SESSION) === '1' } catch { return false }
}
function saveLanguageSession(value) {
  try { value ? sessionStorage.setItem(LANG_SESSION, '1') : sessionStorage.removeItem(LANG_SESSION) } catch { /* private mode */ }
}

export function AuthProvider({ children }) {
  const toast = useToast()
  const { t } = useI18n()
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!tokenStore.get())
  const [languageReady, setLanguageReady] = useState(languageConfirmed)
  const confirmLanguage = useCallback(() => { saveLanguageSession(true); setLanguageReady(true) }, [])

  const signOut = useCallback(() => {
    tokenStore.set(null)
    saveLanguageSession(false)
    setLanguageReady(false)
    disconnect()
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      signOut()
      toast.info(t('err.signInAgain'))
    })
  }, [signOut, toast, t])

  useEffect(() => {
    if (!tokenStore.get()) return undefined
    const controller = new AbortController()
    api.me(controller.signal)
      .then(setUser)
      .catch((e) => {
        if (e.code === 'ABORTED') return
        if (e.status === 401 || e.status === 403) tokenStore.set(null)
      })
      .finally(() => !controller.signal.aborted && setReady(true))
    return () => controller.abort()
  }, [])

  const finishAuth = useCallback((res) => {
    if (res.token) {
      saveLanguageSession(false)
      setLanguageReady(false)
      tokenStore.set(res.token)
      setUser(res.user)
    }
    return res
  }, [])

  const value = useMemo(() => ({
    user,
    ready,
    languageReady,
    confirmLanguage,
    isCustomer: user?.role === 'CUSTOMER',
    isVendor: user?.role === 'VENDOR',
    isAdmin: user?.role === 'ADMIN',
    login: async (identifier, password) => finishAuth(await api.login({ identifier, password })),
    register: async (body) => finishAuth(await api.register(body)),
    logout: signOut,
    refresh: async () => setUser(await api.me()),
    updateProfile: async (body) => { const updated = await api.updateProfile(body); setUser(updated); return updated },
  }), [user, ready, languageReady, confirmLanguage, finishAuth, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
