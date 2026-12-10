import { useRef } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'
import LanguageSwitcher from './LanguageSwitcher'
import Notifications from './Notifications'
import { useI18n } from '../i18n'
import { homeFor } from './ProtectedRoute'
export default function PublicNav({user}){
 const {t,lang}=useI18n()
 const dialog=useRef(null)
 const labels=({en:['Explore vendors','Demand map demo','For vendors','Vendor login','Menu'],hi:['विक्रेता खोजें','माँग का नक्शा (डेमो)','विक्रेताओं के लिए','विक्रेता लॉगिन','मेनू'],ta:['விற்பவர்களைத் தேடுங்கள்','தேவை வரைபட மாதிரி','விற்பவர்களுக்கு','விற்பவர் உள்நுழைவு','பட்டி']})[lang]||['Explore vendors','Demand map demo','For vendors','Vendor login','Menu']
 const links=()=> <><Link to="/vendors" onClick={()=>dialog.current?.close()}>{labels[0]}</Link><a href="#try" onClick={()=>dialog.current?.close()}>{labels[1]}</a><a href="#people" onClick={()=>dialog.current?.close()}>{labels[2]}</a></>
 return <header className="fw-public-nav">
  <a className="fw-skip" href="#main">Skip to content</a>
  <Link className="fw-public-brand" to="/" aria-label={t('nav.home')}><svg width="37" height="37" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="currentColor"/><path d="M20 31c-4-5-10-10-10-15a10 10 0 0 1 20 0c0 5-6 10-10 15Z" stroke="var(--fw-canvas)" strokeWidth="1.6" fill="none"/><path d="M15 19q0-8 11-9-1 9-11 9m0 0 6-5" stroke="var(--fw-canvas)" strokeWidth="1.6" fill="none" strokeLinecap="round"/></svg><span>FerryWala<span className="fw-brand-period">.</span></span></Link>
  <nav className="fw-public-links" aria-label={t('nav.main')}>{links()}</nav>
  <div className="fw-public-actions"><LanguageSwitcher/><Notifications/><Link className="fw-public-login" to={user?homeFor(user):'/login'}>{user?t('land.ctaDashboard'):t('nav.signIn')}</Link><button type="button" className="fw-public-menu" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()} aria-label={labels[4]}><Icon name="list" size={25}/></button></div>
  <dialog className="fw-public-dialog" ref={dialog} aria-label={labels[4]} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
    <div><button className="icon-btn" onClick={()=>dialog.current.close()} aria-label={t('common.close')}><Icon name="x"/></button><nav aria-label={t('nav.main')}>{links()}<Link to={user?homeFor(user):'/login'} onClick={()=>dialog.current.close()}>{user?t('land.ctaDashboard'):t('nav.signIn')}</Link>{!user&&<Link to="/register?role=VENDOR" onClick={()=>dialog.current.close()}>{t('nav.joinVendor')}</Link>}</nav></div>
  </dialog>
 </header>
}
