import { useState } from 'react'
import { api, warmBackend } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { useLive } from '../lib/useLive'
import { useI18n } from '../i18n'
import VendorCard from './VendorCard'
import { ErrorState, ListSkeleton } from './States'

export default function ShopDirectory({query='',category=''}) {
 const {t}=useI18n()
 const [page,setPage]=useState(0)
 const result=useAsync(async signal=>{
   await warmBackend()
   if(signal.aborted)throw Object.assign(new Error('Aborted'),{code:'ABORTED'})
   return {page,...await api.vendorDirectory({q:query,category:category||undefined,page},signal)}
 },[query,category,page])
 useLive('/topic/vendors/status',()=>result.reload())
 const data=result.data?.page===page?result.data:null
 return <section className="fw-shop-directory stack-sm">
   <h2>{t('directory.title')}</h2><p className="muted small">{t('directory.help')}</p>
   {result.loading&&!data&&<ListSkeleton count={2}/>}
   {result.error&&<ErrorState error={result.error} onRetry={result.reload}/>}
   {!result.error&&data?.items.length>0&&<div className="vendor-grid">{data.items.map(v=><VendorCard key={v.id} v={v}/>)}</div>}
   {!result.loading&&!result.error&&data&&!data.items.length&&<p className="muted">{t('directory.empty')}</p>}
   <div className="row-gap">
     {page>0&&<button className="btn btn-ghost" disabled={result.loading} onClick={()=>setPage(p=>p-1)} aria-label={t('directory.previous')}>← {t('directory.previous')}</button>}
     {data?.hasMore&&!result.error&&<button className="btn btn-ghost" disabled={result.loading} onClick={()=>setPage(p=>p+1)}>{t('browse.more')} →</button>}
   </div>
 </section>
}
