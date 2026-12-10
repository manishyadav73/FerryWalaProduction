import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import { useAuth } from '../context/Auth'
import { useLocation2 } from '../context/Location'
import { useI18n } from '../i18n'
import { useTitle } from '../lib/useTitle'
import { api } from '../lib/api'

export default function Account() {
  const { t, errMsg } = useI18n()
  useTitle(t('settings.title'))
  const { user, logout, updateProfile } = useAuth()
  const { location, clear } = useLocation2()
  const nav = useNavigate()
  const [name,setName]=useState(user.name||'')
  const [username,setUsername]=useState(user.username||'')
  const [current,setCurrent]=useState('')
  const [next,setNext]=useState('')
  const [confirm,setConfirm]=useState('')
  const [busy,setBusy]=useState('')
  const [error,setError]=useState('')
  const [success,setSuccess]=useState('')
  async function save(e){
    e.preventDefault();if(busy)return
    setError('');setSuccess('');setBusy('profile')
    try{const u=await updateProfile({name:name.trim(),username:username.trim()});setName(u.name);setUsername(u.username);setSuccess(t('settings.saved'))}
    catch(err){setError(errMsg(err))}finally{setBusy('')}
  }
  async function password(e){
    e.preventDefault();if(busy)return
    setError('');setSuccess('')
    if(next!==confirm){setError(t('settings.mismatch'));return}
    setBusy('password')
    try{await api.changePassword({currentPassword:current,newPassword:next});setCurrent('');setNext('');setConfirm('');setSuccess(t('settings.passwordSaved'))}
    catch(err){setError(errMsg(err))}finally{setBusy('')}
  }
  return <div className="page narrow stack">
    <h1>{t('settings.title')}</h1>
    {error&&<p className="form-error" role="alert">{error}</p>}
    {success&&<p className="note" role="status">{success}</p>}
    <form className="card stack-sm" onSubmit={save}>
      <h2 className="h2-sm">{t('settings.personal')}</h2>
      <label className="field"><span>{t('auth.name')}</span><input className="input" value={name} onChange={e=>setName(e.target.value)} required minLength={2} maxLength={60} autoComplete="name"/></label>
      <label className="field"><span>{t('auth.username')}</span><input className="input" value={username} onChange={e=>setUsername(e.target.value)} required minLength={3} maxLength={24} pattern="[A-Za-z0-9_.]+" autoComplete="username"/></label>
      <label className="field"><span>{t('auth.email')}</span><input className="input" value={user.email} readOnly type="email"/></label>
      <p className="muted small">{t('settings.emailLocked')}</p>
      <button className="btn btn-primary" disabled={!!busy}>{busy==='profile'?t('common.saving'):t('settings.save')}</button>
    </form>
    <form className="card stack-sm" onSubmit={password}>
      <h2 className="h2-sm">{t('settings.password')}</h2>
      <label className="field"><span>{t('settings.current')}</span><input className="input" type="password" autoComplete="current-password" required maxLength={72} value={current} onChange={e=>setCurrent(e.target.value)}/></label>
      <label className="field"><span>{t('settings.new')}</span><input className="input" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={next} onChange={e=>setNext(e.target.value)}/></label>
      <label className="field"><span>{t('settings.confirm')}</span><input className="input" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>
      <p className="muted small">{t('auth.vPassword')}</p>
      <button className="btn btn-primary" disabled={!!busy}>{busy==='password'?t('common.saving'):t('settings.password')}</button>
    </form>
    <div className="card stack-sm"><h3>{t('account.location')}</h3><p className="muted">{location?location.label:t('account.noLocation')}</p><div className="row-gap"><Link className="btn btn-ghost" to="/vendors">{t('account.changeLocation')}</Link>{location&&<button className="btn btn-ghost" onClick={clear}>{t('account.forget')}</button>}</div></div>
    <Link className="btn btn-ghost btn-block" to="/support"><Icon name="help"/>{t('account.support')}</Link>
    <button className="btn btn-ghost btn-block" onClick={()=>{logout();nav('/')}}><Icon name="logout"/>{t('common.signOut')}</button>
  </div>
}
