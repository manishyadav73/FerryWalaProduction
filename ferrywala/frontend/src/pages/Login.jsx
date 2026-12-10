import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import WaitGames from '../components/WaitGames'
import { gameCopy } from '../i18n/gameCopy'
import { homeFor } from '../components/ProtectedRoute'
import { useAuth } from '../context/Auth'
import { useToast } from '../context/Toast'
import { useI18n } from '../i18n'
import { useTitle } from '../lib/useTitle'
import { api, warmBackend } from '../lib/api'

export default function Login() {
  const { t, errMsg, lang } = useI18n()
  useTitle(t('auth.signIn'))
  const { user, login } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const { state } = useLocation()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [needsVerification, setNeedsVerification] = useState(false)
  const [resendMessage, setResendMessage] = useState('')
  const [starting, setStarting] = useState(true)
  useEffect(() => {
    let active = true
    warmBackend().catch(() => {}).finally(() => { if (active) setStarting(false) })
    return () => { active = false }
  }, [])
  const startingText = ({ en: 'Connecting to FerryWala. The server may be waking up.', hi: 'फ़ेरीवाला से जुड़ रहे हैं। सर्वर चालू हो रहा हो सकता है।', ta: 'ஃபெரிவாலாவுடன் இணைக்கிறது. சேவையகம் தொடங்கிக் கொண்டிருக்கலாம்.' })[lang]

  if (user) return <Navigate to={state?.from || homeFor(user)} replace />

  async function submit(e) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    setNeedsVerification(false)
    setResendMessage('')
    try {
      const res = await login(identifier.trim(), password)
      nav(state?.from || homeFor(res.user), { replace: true })
    } catch (err) {
      setError(errMsg(err))
      setNeedsVerification(err.code === 'EMAIL_NOT_VERIFIED')
      if (err.code === 'NETWORK') toast.error(errMsg(err))
    } finally {
      setBusy(false)
    }
  }

  async function resend() {
    if (busy || !identifier.trim() || !password) return
    setBusy(true)
    setResendMessage('')
    try {
      const result = await api.resendPendingVerification({ identifier: identifier.trim(), password })
      setResendMessage(result.message)
    } catch (err) {
      setResendMessage(errMsg(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth fw-auth-play">
      <form className="card auth-card stack" onSubmit={submit} noValidate>
        <div>
          <h1>{t('auth.welcomeBack')}</h1>
          <p className="muted">{t('auth.signInSub')}</p>
        </div>
        {starting && <p className="muted small" role="status"><Icon name="clock" size={18}/> {startingText}</p>}
        {error && <p className="form-error shake" role="alert" key={error}>{error}</p>}
        <label className="field">
          <span>{t('auth.identifier')}</span>
          <input className="input" value={identifier} onChange={(e) => setIdentifier(e.target.value)} autoComplete="username" autoCapitalize="none" required />
        </label>
        <label className="field">
          <span>{t('auth.password')}</span>
          <span className="input-wrap">
            <input className="input" type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            <button type="button" className="icon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? t('auth.hidePw') : t('auth.showPw')}><Icon name={show ? 'eyeoff' : 'eye'} size={20} /></button>
          </span>
        </label>
        {needsVerification && <button type="button" className="btn btn-block" disabled={busy || !identifier || !password} onClick={resend}>Resend confirmation email</button>}
        {resendMessage && <p className="small" role="status">{resendMessage}</p>}
        <p className="small"><Link to="/forgot-password">{t('auth.forgot')}</Link></p>
        <button className="btn btn-primary btn-block btn-lg" disabled={busy || !identifier || !password} aria-busy={busy}>{busy ? t('auth.signingIn') : t('auth.signIn')}</button>
        {(starting || busy) && <a className="wg-jump" href="#fw-wait-games">🎮 {(gameCopy[lang] || gameCopy.en).wait}</a>}
        <p className="center muted">{t('auth.newHere')} <Link to="/register">{t('auth.createAccount')}</Link> {t('auth.or')} <Link to="/register?role=VENDOR">{t('auth.joinAsVendor')}</Link></p>
      </form>
      <WaitGames waiting={starting || busy} />
    </div>
  )
}
