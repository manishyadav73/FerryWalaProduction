import { lazy, Suspense } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SimpleHome from '../components/SimpleHome'
import { useI18n } from '../i18n'
import { useTitle } from '../lib/useTitle'
const LandingDetails=lazy(()=>import('./LandingDetails'))
const BACK={en:'Simple mode',hi:'आसान मोड',ta:'எளிய முறை'}
export default function Landing(){
 const [params]=useSearchParams()
 const {lang}=useI18n()
 useTitle('')
 if(params.get('mode')!=='details')return <SimpleHome/>
 return <><div className="sh-detail-bar"><Link className="sh-back" to="/">{BACK[lang]||BACK.en}</Link></div><Suspense fallback={<div role="status" className="sh-panel">FerryWala…</div>}><LandingDetails/></Suspense></>
}
