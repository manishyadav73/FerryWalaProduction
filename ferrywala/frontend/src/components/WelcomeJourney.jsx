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

// Original vector artwork: a hand-painted neighbourhood market sign and cart.
function VendorArt() {
  return <svg className="fw-welcome-art" viewBox="0 0 460 270" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="fw-sky" x2="0" y2="1"><stop stopColor="#ecd6a1"/><stop offset="1" stopColor="#bf8455"/></linearGradient>
      <linearGradient id="fw-wood" x2="0" y2="1"><stop stopColor="#bd7746"/><stop offset="1" stopColor="#754528"/></linearGradient>
      <radialGradient id="fw-tomato" cx=".32" cy=".25" r=".75"><stop stopColor="#ffb77b"/><stop offset=".37" stopColor="#d85b36"/><stop offset="1" stopColor="#8f3324"/></radialGradient>
      <radialGradient id="fw-lime" cx=".28" cy=".22" r=".85"><stop stopColor="#e0d47f"/><stop offset=".5" stopColor="#8fa557"/><stop offset="1" stopColor="#48603d"/></radialGradient>
      <pattern id="fw-grain" width="31" height="23" patternUnits="userSpaceOnUse"><path d="M2 4h11m5 9h10M6 19h8" stroke="#fff4d7" strokeWidth=".6" opacity=".23"/></pattern>
      <pattern id="fw-awning" width="42" height="50" patternUnits="userSpaceOnUse"><rect width="42" height="50" fill="#eddbab"/><rect width="20" height="50" fill="#a44932"/></pattern>
    </defs>
    <circle cx="282" cy="88" r="78" fill="url(#fw-sky)" opacity=".92"/>
    <g opacity=".35" fill="#cbb990"><path d="M5 184v-52h43v-36h43v88zM103 184V73h55v111zM171 184v-63h46v63zM358 184V79h46v105zM410 184v-70h45v70z"/></g>
    <path d="M0 224Q218 207 460 225v45H0z" fill="#25463b"/>
    <ellipse cx="239" cy="246" rx="190" ry="15" fill="#112d26" opacity=".45"/>
    <g stroke="#553824" strokeWidth="5"><path d="M56 64v151M289 64v151"/></g>
    <path d="M37 48H311l-15 40H22z" fill="url(#fw-awning)" stroke="#61452d" strokeWidth="2"/>
    <path d="M22 88h274v12q-12 12-23 0-11 12-23 0-11 12-23 0-11 12-23 0-11 12-23 0-11 12-23 0-11 12-23 0-11 12-23 0-11 12-23 0-11 12-23 0-11 12-23 0-11 12-21 0z" fill="url(#fw-awning)"/>
    <path d="M43 142h257l-10 70H55z" fill="url(#fw-wood)" stroke="#513624" strokeWidth="2"/>
    <path d="M49 161h245M52 184h239M68 149v61m102-61v61m103-61v61" stroke="#68442b" strokeWidth="2" opacity=".8"/>
    <path d="M44 142h257v70H44z" fill="url(#fw-grain)"/>
    <g stroke="#242c27" strokeWidth="4" fill="#8c8871"><circle cx="90" cy="224" r="22"/><circle cx="252" cy="224" r="22"/></g>
    <g stroke="#393f32" strokeWidth="2"><path d="M90 203v42m-21-21h42m-35-15 29 30m0-30-29 30M252 203v42m-21-21h42m-35-15 29 30m0-30-29 30"/></g>
    <g fill="#d9c49b"><circle cx="90" cy="224" r="5"/><circle cx="252" cy="224" r="5"/></g>
    <g fill="#705031" stroke="#c49860"><path d="M48 126h75v25H48zM127 126h76v25h-76zM207 126h80v25h-80z"/></g>
    <g fill="url(#fw-tomato)">{[0,1,2,3,4,5,6,7,8].map(i=><circle key={i} cx={57+(i%5)*13+(i>4?6:0)} cy={i>4?116:129} r="9"/>)}</g>
    <g fill="#49643e">{[0,1,2,3,4,5].map(i=><path key={i} d={'M'+(138+i*11)+' 140q-14-20 0-29 15 7 0 29z'}/>)}</g>
    <g fill="url(#fw-lime)">{[0,1,2,3,4,5,6,7,8].map(i=><circle key={i} cx={216+(i%5)*14+(i>4?6:0)} cy={i>4?116:130} r="9"/>)}</g>
    <path d="M328 170l-8 63h18l15-48 11 48h19l-6-64" fill="#344b4b"/>
    <path d="M320 230h18l5 9h-30q-5-7 7-9M364 230h19l8 9h-27z" fill="#1c302c"/>
    <path d="M324 111q25-17 49 0l10 63h-65z" fill="#e6bc78" stroke="#976a41" strokeWidth="2"/>
    <path d="M331 113l4 47h36l-4-47" fill="#a64b35"/><path d="M334 143h34v20h-34z" fill="#b85d42" stroke="#7f412e"/>
    <circle cx="349" cy="88" r="22" fill="#bd845f"/>
    <path d="M326 89q-3-29 24-29 23 0 25 26-14-10-28-12-7 11-21 15" fill="#2d3229"/>
    <path d="M328 80q22-12 43 0" fill="none" stroke="#d8b77b" strokeWidth="6"/>
    <path d="M339 90h3m15 0h3" stroke="#292f25" strokeWidth="3" strokeLinecap="round"/><path d="M341 101q8 6 15-1" fill="none" stroke="#663b2d" strokeWidth="2"/>
    <path d="M326 118l-18 28-15-5" fill="none" stroke="#bd845f" strokeWidth="10" strokeLinecap="round"/>
    <g className="fw-pull-arm"><path d="M372 118l22-28-7-33" fill="none" stroke="#bd845f" strokeWidth="10" strokeLinecap="round"/><path d="M387 55V0" stroke="#f2dc9b" strokeWidth="2" strokeDasharray="3 2"/><circle cx="387" cy="55" r="6" fill="#bd845f"/></g>
    <g stroke="#d5c18c" strokeWidth="2" opacity=".7"><path d="M10 37L314 18M50 34l4 18 12-19m23-2 7 18 10-19m24-1 8 18 11-20m24-1 8 17 10-18m24-1 8 17 11-19m24-1 8 18 12-20" fill="#a86a46"/></g>
  </svg>
}
function Action({ icon, label, to, onClick, disabled, badge }) {
  const body = <><span className="fw-action-icon" aria-hidden="true"><Icon name={icon} size={28}/></span><b>{label}</b>{badge > 0 && <span className="fw-action-badge">{badge}</span>}<Icon name="chevron" size={19}/></>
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
    if (!speak(c[isVendor ? 13 : 18], (copy[lang] ? speechLang : 'en-GB'), { onEnd: () => setSpeaking(false), onError: () => setNotice(true) })) { setSpeaking(false); setNotice(true) }
  }
  if (!open) return <button className="fw-welcome-restore" type="button" onClick={() => setOpen(true)}><Icon name="sparkle"/> {c[12]}</button>
  return <section className="fw-welcome" aria-label={c[0]}>
    <div className="fw-welcome-stage">
      <div className="fw-welcome-poster"><span className="fw-poster-roll" aria-hidden="true"/><span className="fw-poster-brand" aria-hidden="true">FERRY / WALLA</span><h2>{c[0]}</h2><strong>{c[isVendor ? 1 : 14]}</strong><p>{c[isVendor ? 2 : 19]}</p><div className="fw-creator-credit fw-creator-welcome" lang="en" dir="ltr"><small>Every street has a story.</small><strong>Manish Yadav</strong><i className="fw-signature-rule" aria-hidden="true"/><b>The mind behind FerryWala</b><span>Built for every gali. Inspired by every vendor.</span></div></div>
      <div className="fw-market-scene"><VendorArt/></div>
      <button className="fw-welcome-close" type="button" aria-label={c[11]} onClick={() => { stopSpeaking(); setSpeaking(false); setOpen(false) }}><Icon name="x"/></button>
    </div>
    <div className="fw-welcome-tools">
      <button type="button" className="fw-voice" aria-pressed={speaking} onClick={voice}><Icon name={speaking ? 'stop' : 'speaker'} size={27}/>{c[speaking ? 9 : 8]}</button>
      {notice && <p role="status">{c[10]}</p>}
      <div className="fw-actions">{isVendor ? <>
        <Action icon="cart" label={c[3]} to="/vendor/products?add=1"/>
        {vendor && !hasLocation && !vendor.online ? <Action icon="pin" label={c[6]} to="/vendor/profile"/> : <Action icon={vendor?.online ? 'check' : 'pin'} label={c[vendor?.online ? 7 : 4]} disabled={!vendor || busy || vendor.online} onClick={onGoOnline}/>}
        <Action icon="box" label={c[5]} to="/vendor/requests" badge={pending}/>
      </> : <>
        <Action icon="pin" label={c[15]} onClick={() => document.getElementById('fw-find-vendors')?.scrollIntoView({block:'start'})}/>
        <Action icon="cart" label={c[16]} to="/cart"/><Action icon="box" label={c[17]} to="/orders"/>
      </>}</div>
    </div>
  </section>
}
