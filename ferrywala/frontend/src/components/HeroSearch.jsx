import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18n } from '../i18n'
import { useLocation2 } from '../context/Location'
import LocationPicker from './LocationPicker'
import Icon from './Icon'

const QUICK = ['tomato','mango','flowers','tea']
const AREAS = [
 ['Anna Nagar',13.0850,80.2101],['T. Nagar',13.0418,80.2341],['Adyar',13.0064,80.2574],
 ['Mylapore',13.0337,80.2684],['Velachery',12.9815,80.2180],['Nungambakkam',13.0569,80.2425],
 ['Kilpauk',13.0784,80.2424],['Besant Nagar',13.0003,80.2667],['Porur',13.0382,80.1565],
 ['Ambattur',13.1143,80.1548],['Perambur',13.1210,80.2326],['Tambaram',12.9249,80.1000]
]
const TXT={en:['Choose your area','Chennai neighbourhoods','Select an area or use your exact location','Close location picker'],hi:['अपना इलाका चुनें','चेन्नई के इलाके','इलाका चुनें या अपनी जगह का उपयोग करें','बंद करें'],ta:['உங்கள் பகுதியைத் தேர்ந்தெடுக்கவும்','சென்னையின் பகுதிகள்','பகுதியைத் தேர்ந்தெடுக்கவும் அல்லது உங்கள் இருப்பிடத்தைப் பயன்படுத்தவும்','மூடு']}
export default function HeroSearch(){
 const {t,lang}=useI18n(), nav=useNavigate()
 const {location,setLocation}=useLocation2()
 const [q,setQ]=useState(''),[area,setArea]=useState('')
 const dialog=useRef(null)
 const c=TXT[lang]||TXT.en
 const go=text=>nav('/vendors'+(text.trim()?'?q='+encodeURIComponent(text.trim().slice(0,60)):''))
 function choose(l){setLocation(l);dialog.current?.close()}
 useEffect(()=>()=>dialog.current?.close(),[])
 return <div className="fw-unified-search">
   <div className="fw-search-bar">
     <button type="button" className="fw-search-location" onClick={()=>dialog.current?.showModal()} aria-haspopup="dialog"><Icon name="pin" size={20}/><span>{location?.label||c[0]}</span><Icon name="chevron" size={15}/></button>
     <form role="search" onSubmit={e=>{e.preventDefault();go(q)}}>
       <Icon name="search" size={20}/><label className="sr-only" htmlFor="hs-q">{t('hero.searchLabel')}</label>
       <input id="hs-q" value={q} maxLength={60} onChange={e=>setQ(e.target.value)} placeholder={t('hero.searchPlaceholder')} autoComplete="off"/>
       {q&&<button className="fw-search-clear" type="button" onClick={()=>setQ('')} aria-label={t('common.clear')}><Icon name="x" size={18}/></button>}
       <button className="fw-search-submit" type="submit">{t('hero.searchGo')}</button>
     </form>
   </div>
   <div className="fw-quick-filters" role="group" aria-label={t('hero.quick')}>
     {QUICK.map((k,i)=><button key={k} type="button" aria-pressed={q===k} onClick={()=>{setQ(q===k?'':k);go(q===k?'':k)}}><Icon name={['leaf','leaf','sun','store'][i]} size={18}/>{t('hero.q.'+k)}</button>)}
   </div>
   <dialog ref={dialog} className="fw-area-dialog" aria-labelledby="fw-area-title" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
     <div className="fw-area-inner">
       <div className="fw-area-head"><h2 id="fw-area-title">{c[0]}</h2><button className="icon-btn" onClick={()=>dialog.current.close()} aria-label={c[3]}><Icon name="x"/></button></div>
       <p>{c[2]}</p>
       <LocationPicker value={location} onChange={choose} showMap={false}/>
       <h3>{c[1]}</h3><input className="input" value={area} onChange={e=>setArea(e.target.value)} placeholder={t('geo.searchPlaceholder')} aria-label={c[1]}/>
       <div className="fw-area-list">{AREAS.filter(([n])=>n.toLowerCase().includes(area.toLowerCase())).map(([name,lat,lng])=><button key={name} type="button" onClick={()=>choose({lat,lng,label:name+', Chennai',source:'search'})}><Icon name="pin" size={17}/>{name}{location?.label===name+', Chennai'&&<Icon name="check" size={18}/>}</button>)}</div>
     </div>
   </dialog>
 </div>
}
