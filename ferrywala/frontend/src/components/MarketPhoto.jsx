import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'
import { useLocation2 } from '../context/Location'
import { useI18n } from '../i18n'
import { useAsync } from '../lib/useAsync'
import { api, warmBackend } from '../lib/api'
import { useLive } from '../lib/useLive'

export const MARKET_PHOTO='https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1000&q=80'
const COPY={
 en:{photo:'Fresh produce at a market · illustrative photograph',near:'Explore sellers near you',active:'verified, active vendors within 1 km',choose:'Select your location for local results',loading:'Checking nearby sellers…',unavailable:'Nearby data unavailable',demand:'Where demand is growing',demo:'Explore how demand signals work',now:'Open now',none:'No verified active vendors within 1 km'},
 hi:{photo:'बाज़ार में ताज़ा सामान · उदाहरण फ़ोटो',near:'अपने पास के विक्रेता खोजें',active:'सत्यापित सक्रिय विक्रेता 1 किमी के भीतर',choose:'स्थानीय परिणामों के लिए जगह चुनें',loading:'पास के विक्रेता खोज रहे हैं…',unavailable:'आसपास की जानकारी उपलब्ध नहीं है',demand:'कहाँ माँग बढ़ रही है',demo:'समझें माँग की जानकारी कैसे काम करती है',now:'अभी खुले हैं',none:'1 किमी में कोई सत्यापित सक्रिय विक्रेता नहीं'},
 ta:{photo:'சந்தையில் புதிய பொருட்கள் · மாதிரிப் புகைப்படம்',near:'அருகிலுள்ள விற்பவர்களைத் தேடுங்கள்',active:'1 கி.மீ. தொலைவில் சரிபார்க்கப்பட்ட செயலில் உள்ள விற்பனையாளர்கள்',choose:'உள்ளூர் முடிவுகளுக்கு இடத்தைத் தேர்ந்தெடுக்கவும்',loading:'அருகிலுள்ள விற்பனையாளர்களைத் தேடுகிறது…',unavailable:'அருகிலுள்ள தரவு கிடைக்கவில்லை',demand:'தேவை அதிகரிக்கும் இடங்கள்',demo:'தேவைத் தகவல் எப்படி செயல்படுகிறது',now:'இப்போது திறந்துள்ளது',none:'1 கி.மீ. தொலைவில் சரிபார்க்கப்பட்ட செயலில் உள்ள விற்பனையாளர்கள் இல்லை'}
}
export default function MarketPhoto(){
 const {location}=useLocation2()
 const {lang,dist,t}=useI18n()
 const c=COPY[lang]||COPY.en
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
 const status=!location?c.choose:result.loading?c.loading:result.error?c.unavailable:verified.length?verified.length+' '+c.active:c.none
 return <figure className="ms-hero-figure fw-photo-feature">
   <div className={'fw-photo-arch '+(loaded?'loaded':'')}>
    {!failed?<img src={MARKET_PHOTO} alt={c.photo} width={1000} height={1250} fetchPriority="high" decoding="async" onLoad={()=>setLoaded(true)} onError={()=>setFailed(true)}/>:<div className="fw-photo-fallback"><Icon name="leaf" size={52}/></div>}
   </div>
   <Link className="fw-photo-float fw-photo-vendor" to={closest?'/vendors/'+closest.id:'/vendors'}>
     <span className="fw-photo-monogram">{closest?closest.shopName.slice(0,2).toUpperCase():<Icon name="store" size={26}/>}</span>
     <span><b>{closest?closest.shopName:c.near}</b><small>{closest?dist(closest.distanceKm)+' · '+c.now:status}</small>{closest&&<small>{status}</small>}</span>
     <Icon name="chevron" size={18}/>
   </Link>
   <a className="fw-photo-float fw-photo-demand" href="#try"><span className="fw-photo-monogram"><Icon name="map" size={24}/></span><span><b>{c.demand}</b><small>{c.demo}</small></span><Icon name="chevron" size={18}/></a>
   <figcaption>{c.photo}</figcaption>
 </figure>
}
