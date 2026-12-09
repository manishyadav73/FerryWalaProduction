import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'
import { speak, stopSpeaking } from '../lib/speech'
import Icon from './Icon'
import './WelcomeJourney.css'

const copy = {
  en: ['Welcome to FerryWalla','Your digital market companion','Add goods. Go online. See orders.','Add products','Go online','View orders','Set your location','You are online','Listen to the guide','Stop voice','Voice unavailable. Use the picture buttons.','Hide guide','Show welcome guide','Welcome to FerryWalla. Tap the basket to add products. Tap the location button to set your shop location or go online. Tap the package to see orders.','Your neighbourhood market','Find vendors','My basket','My orders','Welcome to FerryWalla. Tap the map pin to find vendors near you. Tap the basket to see your items. Tap the package to see your orders.','Find nearby sellers, your basket and orders.'],
  hi: ['फ़ेरीवाला में आपका स्वागत है','आपका डिजिटल बाज़ार साथी','सामान जोड़ें। ऑनलाइन हों। ऑर्डर देखें।','सामान जोड़ें','ऑनलाइन हों','ऑर्डर देखें','अपनी जगह चुनें','आप ऑनलाइन हैं','बोलकर समझाएँ','आवाज़ बंद करें','आवाज़ उपलब्ध नहीं है। चित्र वाले बटन इस्तेमाल करें।','गाइड छिपाएँ','स्वागत गाइड देखें','फ़ेरीवाला में आपका स्वागत है। सामान जोड़ने के लिए टोकरी दबाएँ। अपनी जगह चुनने या ऑनलाइन होने के लिए जगह वाला बटन दबाएँ। ऑर्डर देखने के लिए पैकेट दबाएँ।','आपके आस-पास का बाज़ार','विक्रेता खोजें','मेरा सामान','मेरे ऑर्डर','फ़ेरीवाला में आपका स्वागत है। पास के विक्रेता खोजने के लिए जगह वाला बटन दबाएँ। अपना सामान देखने के लिए टोकरी दबाएँ। ऑर्डर देखने के लिए पैकेट दबाएँ।','पास के विक्रेता, अपना सामान और ऑर्डर देखें।'],
  ta: ['ஃபெரிவாலாவிற்கு வரவேற்கிறோம்','உங்கள் டிஜிட்டல் சந்தைத் துணை','பொருட்களைச் சேருங்கள். ஆன்லைனில் வாருங்கள். ஆர்டர்களைப் பாருங்கள்.','பொருட்களைச் சேர்க்க','ஆன்லைனில் வாருங்கள்','ஆர்டர்களைப் பார்க்க','இடத்தைத் தேர்ந்தெடுக்க','நீங்கள் ஆன்லைனில் உள்ளீர்கள்','குரல் வழிகாட்டி','குரலை நிறுத்து','குரல் கிடைக்கவில்லை. படங்களுடன் உள்ள பொத்தான்களைப் பயன்படுத்துங்கள்.','வழிகாட்டியை மறை','வரவேற்பு வழிகாட்டியைக் காட்டு','ஃபெரிவாலாவிற்கு வரவேற்கிறோம். பொருட்களைச் சேர்க்க கூடை பொத்தானை அழுத்துங்கள். இடத்தைத் தேர்ந்தெடுக்க அல்லது ஆன்லைனில் வர இடம் காட்டும் பொத்தானை அழுத்துங்கள். ஆர்டர்களைப் பார்க்க பொட்டலம் உள்ள பொத்தானை அழுத்துங்கள்.','உங்கள் அருகிலுள்ள சந்தை','விற்பனையாளர்களைத் தேட','என் கூடை','என் ஆர்டர்கள்','ஃபெரிவாலாவிற்கு வரவேற்கிறோம். அருகிலுள்ள விற்பனையாளர்களைத் தேட இடம் காட்டும் பொத்தானை அழுத்துங்கள். பொருட்களைப் பார்க்க கூடை பொத்தானை அழுத்துங்கள். ஆர்டர்களைப் பார்க்க பொட்டலத்தை அழுத்துங்கள்.','அருகிலுள்ள விற்பனையாளர்கள், கூடை மற்றும் ஆர்டர்களைப் பாருங்கள்.'],
}

function VendorArt() {
  return <svg className="fw-welcome-art" viewBox="0 0 220 200" aria-hidden="true">
    <circle cx="110" cy="95" r="82" fill="#e7c780" opacity=".2"/>
    <path d="M8 183h205" stroke="#a3c29c" strokeWidth="3"/>
    <path d="M10 110h125l-10 50H23z" fill="#a65425"/><path d="M10 110h125v14H10z" fill="#e2a44e"/>
    <g fill="#e65c3b"><circle cx="30" cy="101" r="12"/><circle cx="50" cy="101" r="12"/><circle cx="40" cy="89" r="12"/></g>
    <g fill="#71ad45"><path d="M62 110Q54 70 80 85Q98 65 102 110z"/><path d="M100 110Q93 80 115 84Q135 75 132 110z"/></g>
    <g fill="#244a3c"><circle cx="38" cy="170" r="13"/><circle cx="109" cy="170" r="13"/></g>
    <g fill="#f3db9e"><circle cx="38" cy="170" r="5"/><circle cx="109" cy="170" r="5"/></g>
    <path d="M153 110l-8 65h18l11-49 9 49h18l-9-65z" fill="#263f55"/>
    <path d="M146 175h19v8h-25zM181 175h21l8 8h-29z" fill="#172e26"/>
    <path d="M149 65q20-14 40 1l8 49h-53z" fill="#f1a744"/>
    <circle cx="169" cy="42" r="20" fill="#bd7950"/><path d="M149 40q-2-26 24-25 23 2 20 25-9-9-19-11-13 8-25 11" fill="#283c32"/>
    <path d="M154 34q16-14 31-2" stroke="#efc66e" strokeWidth="6" fill="none" strokeLinecap="round"/>
    <circle cx="162" cy="44" r="2" fill="#25392c"/><circle cx="178" cy="44" r="2" fill="#25392c"/>
    <path d="M162 53q7 6 14 0" stroke="#663624" strokeWidth="2" fill="none"/>
    <path d="M149 71l-19 35-17-3" stroke="#bd7950" strokeWidth="10" fill="none" strokeLinecap="round"/>
    <g className="fw-pull-arm"><path d="M188 71l15-24-7-24" stroke="#bd7950" strokeWidth="10" fill="none" strokeLinecap="round"/><circle cx="196" cy="20" r="6" fill="#bd7950"/><path d="M196 16V0" stroke="#f7dfad" strokeWidth="2.5"/></g>
  </svg>
}
function Action({ icon, label, to, onClick, disabled, badge }) {
  const body = <><span className="fw-action-icon" aria-hidden="true">{icon}</span><b>{label}</b>{badge > 0 && <span className="fw-action-badge">{badge}</span>}<Icon name="chevron" size={19}/></>
  return to ? <Link className="fw-action" to={to}>{body}</Link> : <button type="button" className="fw-action" disabled={disabled} onClick={onClick}>{body}</button>
}
export default function WelcomeJourney({ role, vendor, pending, onGoOnline, busy }) {
  const { lang, speechLang } = useI18n()
  const c = copy[lang] || copy.en
  const [open,setOpen] = useState(true)
  const [speaking,setSpeaking] = useState(false)
  const [notice,setNotice] = useState(false)
  const isVendor = role === 'VENDOR'
  const hasLocation = Number.isFinite(vendor?.latitude) && Number.isFinite(vendor?.longitude)
  useEffect(() => () => stopSpeaking(), [speechLang])
  function voice() {
    if (speaking) { stopSpeaking(); setSpeaking(false); return }
    setNotice(false); setSpeaking(true)
    if (!speak(c[isVendor ? 13 : 18], speechLang, { onEnd: () => setSpeaking(false) })) { setSpeaking(false); setNotice(true) }
  }
  if (!open) return <button className="fw-welcome-restore" type="button" onClick={() => setOpen(true)}><Icon name="sparkle"/> {c[12]}</button>
  return <section className="fw-welcome" aria-label={c[0]}>
    <div className="fw-welcome-stage">
      <div className="fw-welcome-poster"><span className="fw-poster-roll" aria-hidden="true"/><h2>{c[0]}</h2><strong>{c[isVendor ? 1 : 14]}</strong><p>{c[isVendor ? 2 : 19]}</p><span className="fw-welcome-signature" lang="en">Developed by <i>Manish Yadav</i></span></div>
      <VendorArt/>
      <button className="fw-welcome-close" type="button" aria-label={c[11]} onClick={() => { stopSpeaking(); setSpeaking(false); setOpen(false) }}><Icon name="x"/></button>
    </div>
    <div className="fw-welcome-tools">
      <button type="button" className="fw-voice" aria-pressed={speaking} onClick={voice}><Icon name={speaking ? 'stop' : 'speaker'} size={27}/>{c[speaking ? 9 : 8]}</button>
      {notice && <p role="status">{c[10]}</p>}
      <div className="fw-actions">{isVendor ? <>
        <Action icon="🧺" label={c[3]} to="/vendor/products?add=1"/>
        {vendor && !hasLocation && !vendor.online ? <Action icon="📍" label={c[6]} to="/vendor/profile"/> : <Action icon={vendor?.online ? '🟢' : '📍'} label={c[vendor?.online ? 7 : 4]} disabled={!vendor || busy || vendor.online} onClick={onGoOnline}/>}
        <Action icon="📦" label={c[5]} to="/vendor/requests" badge={pending}/>
      </> : <>
        <Action icon="📍" label={c[15]} onClick={() => document.getElementById('fw-find-vendors')?.scrollIntoView({block:'start'})}/>
        <Action icon="🧺" label={c[16]} to="/cart"/><Action icon="📦" label={c[17]} to="/orders"/>
      </>}</div>
    </div>
  </section>
}
