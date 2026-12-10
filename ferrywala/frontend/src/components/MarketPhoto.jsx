import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'
import { useLocation2 } from '../context/Location'
import { useI18n } from '../i18n'
import { useAsync } from '../lib/useAsync'
import { api, warmBackend } from '../lib/api'
import { useLive } from '../lib/useLive'

export const MARKET_PHOTO='https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1000&q=80'
export default function MarketPhoto(){
 const {location}=useLocation2()
 const {dist,t}=useI18n()
 const [failed,setFailed]=useState(false)
 const [loaded,setLoaded]=useState(false)
 const result=useAsync(async signal=>{
   if(!location)return {key:'',rows:[]}
   const key=location.lat+','+location.lng
   await warmBackend()
   if(signal.aborted)return {key,rows:[]}
   return {key,rows:await api.nearby({lat:location.lat,lng:location.lng,radiusKm:1,onlineOnly:true},signal)}
 },[location?.lat,location?.lng])
 const key=location?location.lat+','+location.lng:''
 const rows=result.data?.key===key?(result.data.rows||[]):[]
 const verified=rows.filter(v=>v.verified&&v.online&&Number.isFinite(v.distanceKm)&&v.distanceKm<=1)
 const closest=[...verified].sort((a,b)=>a.distanceKm-b.distanceKm)[0]
 useLive(location?'/topic/vendors/status':null,ev=>{
   if(!result.data)return
   if(ev.online){result.reload();return}
   result.setData(prev=>prev?{...prev,rows:prev.rows.map(v=>v.id===ev.vendorId?{...v,online:false}:v)}:prev)
 })
 const status=!location?t('photo.choose'):result.loading?t('photo.loading'):result.error?t('photo.unavailable'):verified.length?verified.length+' '+t('photo.active'):t('photo.none')
 return <figure className="ms-hero-figure fw-photo-feature">
   <div className={'fw-photo-arch '+(loaded?'loaded':'')}>
    {!failed?<img src={MARKET_PHOTO} alt={t('photo.caption')} width={1000} height={1250} fetchPriority="high" decoding="async" onLoad={()=>setLoaded(true)} onError={()=>setFailed(true)}/>:<div className="fw-photo-fallback"><Icon name="leaf" size={52}/></div>}
   </div>
   <Link className="fw-photo-float fw-photo-vendor" to={closest?'/vendors/'+closest.id:'/vendors'}>
     <span className="fw-photo-monogram">{closest?closest.shopName.slice(0,2).toUpperCase():<Icon name="store" size={26}/>}</span>
     <span><b>{closest?closest.shopName:t('photo.near')}</b><small>{closest?dist(closest.distanceKm)+' · '+t('photo.now'):status}</small>{closest&&<small>{status}</small>}</span>
     <Icon name="chevron" size={18}/>
   </Link>
   <a className="fw-photo-float fw-photo-demand" href="#try"><span className="fw-photo-monogram"><Icon name="map" size={24}/></span><span><b>{t('photo.demand')}</b><small>{t('photo.demo')}</small></span><Icon name="chevron" size={18}/></a>
   <figcaption>{t('photo.caption')}</figcaption>
 </figure>
}
