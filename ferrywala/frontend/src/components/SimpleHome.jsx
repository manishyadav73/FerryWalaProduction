import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/Auth'
import { useI18n } from '../i18n'
import { PRODUCT_NAMES } from '../i18n/products'
import { canListen, canSpeak, listen, speak, stopSpeaking } from '../lib/speech'
import Icon from './Icon'
import { homeFor } from './ProtectedRoute'
import '../styles/simple-home.css'

const COPY = {
 en: { hello:'Welcome to FerryWala', title:'What would you like to do?', buy:'I want to buy', sell:'I want to sell', buyHelp:'Find goods and sellers near your home.', sellHelp:'Find where customers need your goods.', listen:'Listen', stop:'Stop', change:'Choose language', need:'What do you need?', say:'Tap and say what you need', hearing:'Listening… tap to stop', edit:'Check or change what we heard', search:'Find sellers', all:'See all nearby sellers', back:'Go back', seller:'Sell your goods', sellerText:'Add your goods and get suggestions about where people need them.', join:'Start selling', signin:'Already have an account? Sign in', dashboard:'Open my dashboard', voiceFail:'Voice is unavailable. You can choose a picture or type.', noSpeech:'We could not hear you. Try again or choose a picture.', privacy:'Voice recognition may use your browser provider’s speech service.', details:'See how FerryWala works', story:'How it works', next:'Next', replay:'Play again', step:['Tell us what you need.','FerryWala groups requests by area.','Sellers see suggested areas and can come closer to you.'], guide:'Welcome to FerryWala. If you want to buy something, tap the basket. If you sell goods, tap the cart. You can speak instead of typing. FerryWala helps sellers find the areas where people need their goods.', buyVoice:'Tap a product picture, or press the microphone and tell us what you need. Check what we heard before searching.', sellVoice:'Add your products and see suggested areas where customers need your goods. Tap start selling to get started.', pre:'Choose English', voiceOff:'Voice not available on this device.' },
 hi: { hello:'फ़ेरीवाला में आपका स्वागत है', title:'आप क्या करना चाहते हैं?', buy:'मुझे सामान खरीदना है', sell:'मुझे सामान बेचना है', buyHelp:'घर के पास सामान और बेचने वाले खोजें।', sellHelp:'जानें किस इलाके में आपके सामान की माँग है।', listen:'सुनें', stop:'बंद करें', change:'भाषा चुनें', need:'आपको क्या चाहिए?', say:'बटन दबाकर बोलें', hearing:'सुन रहे हैं… बंद करने के लिए दबाएँ', edit:'सुनी हुई बात जाँचें या बदलें', search:'बेचने वाले खोजें', all:'पास के सभी बेचने वाले देखें', back:'वापस जाएँ', seller:'अपना सामान बेचें', sellerText:'अपना सामान जोड़ें और जानें किस इलाके में लोगों को उसकी ज़रूरत है।', join:'बेचना शुरू करें', signin:'खाता है? लॉगिन करें', dashboard:'मेरा डैशबोर्ड खोलें', voiceFail:'आवाज़ उपलब्ध नहीं है। चित्र चुनें या लिखें।', noSpeech:'आवाज़ समझ नहीं आई। फिर बोलें या चित्र चुनें।', privacy:'आवाज़ पहचानने के लिए आपका ब्राउज़र अपनी सेवा इस्तेमाल कर सकता है।', details:'फ़ेरीवाला कैसे काम करता है', story:'कैसे काम करता है', next:'आगे', replay:'फिर देखें', step:['लोग बताते हैं उन्हें क्या चाहिए।','फ़ेरीवाला इलाके के हिसाब से माँग जोड़ता है।','बेचने वालों को सही इलाके का सुझाव मिलता है।'], guide:'फ़ेरीवाला में आपका स्वागत है। सामान खरीदना है तो टोकरी दबाएँ। सामान बेचना है तो ठेले वाला बटन दबाएँ। लिखने की जगह आप बोल भी सकते हैं। फ़ेरीवाला बेचने वालों को उन इलाकों का सुझाव देता है जहाँ उनके सामान की माँग है।', buyVoice:'सामान का चित्र दबाएँ, या माइक दबाकर बोलें आपको क्या चाहिए। खोजने से पहले सुनी हुई बात जाँच लें।', sellVoice:'अपना सामान जोड़ें और जानें कहाँ उसकी माँग है। शुरू करने के लिए बेचना शुरू करें वाला बटन दबाएँ।', pre:'हिन्दी चुनें', voiceOff:'इस फ़ोन पर आवाज़ उपलब्ध नहीं है।' },
 ta: { hello:'ஃபெரிவாலாவிற்கு வரவேற்கிறோம்', title:'நீங்கள் என்ன செய்ய விரும்புகிறீர்கள்?', buy:'பொருட்கள் வாங்க வேண்டும்', sell:'பொருட்கள் விற்க வேண்டும்', buyHelp:'வீட்டுக்கு அருகில் பொருட்களையும் விற்பவர்களையும் தேடுங்கள்.', sellHelp:'எந்தப் பகுதியில் உங்கள் பொருட்கள் தேவை என அறியுங்கள்.', listen:'கேளுங்கள்', stop:'நிறுத்து', change:'மொழியைத் தேர்ந்தெடுக்க', need:'உங்களுக்கு என்ன வேண்டும்?', say:'பொத்தானை அழுத்திப் பேசுங்கள்', hearing:'கேட்கிறது… நிறுத்த அழுத்துங்கள்', edit:'கேட்டதைச் சரிபார்க்கவும் அல்லது மாற்றவும்', search:'விற்பவர்களைத் தேடுங்கள்', all:'அருகிலுள்ள அனைவரையும் பார்க்க', back:'திரும்பு', seller:'உங்கள் பொருட்களை விற்க', sellerText:'பொருட்களைச் சேர்த்து எந்தப் பகுதியில் அவை தேவை என்பதை அறியுங்கள்.', join:'விற்கத் தொடங்குங்கள்', signin:'கணக்கு உள்ளதா? உள்நுழையுங்கள்', dashboard:'என் டாஷ்போர்டைத் திற', voiceFail:'குரல் கிடைக்கவில்லை. படத்தைத் தேர்ந்தெடுக்கவும் அல்லது தட்டச்சு செய்யவும்.', noSpeech:'குரல் புரியவில்லை. மீண்டும் பேசுங்கள் அல்லது படத்தைத் தேர்ந்தெடுங்கள்.', privacy:'குரல் அடையாளத்திற்கு உலாவி அதன் குரல் சேவையைப் பயன்படுத்தலாம்.', details:'ஃபெரிவாலா எப்படி செயல்படுகிறது', story:'எப்படி வேலை செய்கிறது', next:'அடுத்து', replay:'மீண்டும் பார்க்க', step:['மக்கள் தங்களுக்குத் தேவையானதைச் சொல்கிறார்கள்.','ஃபெரிவாலா பகுதி வாரியாக தேவையைச் சேர்க்கிறது.','விற்பவர்களுக்கு தேவையுள்ள பகுதி பரிந்துரைக்கப்படுகிறது.'], guide:'ஃபெரிவாலாவிற்கு வரவேற்கிறோம். வாங்க வேண்டுமென்றால் கூடை பொத்தானை அழுத்துங்கள். விற்க வேண்டுமென்றால் வண்டி பொத்தானை அழுத்துங்கள். தட்டச்சு செய்யாமல் பேசலாம். தேவையுள்ள பகுதிகளை ஃபெரிவாலா விற்பவர்களுக்கு பரிந்துரைக்கிறது.', buyVoice:'பொருளின் படத்தை அழுத்துங்கள் அல்லது மைக் பொத்தானை அழுத்திப் பேசுங்கள். தேடுவதற்கு முன் கேட்டதைச் சரிபார்க்கவும்.', sellVoice:'பொருட்களைச் சேர்த்து எங்கு தேவை உள்ளது என்பதை அறியுங்கள். விற்கத் தொடங்கும் பொத்தானை அழுத்துங்கள்.', pre:'தமிழைத் தேர்ந்தெடுங்கள்', voiceOff:'இந்த சாதனத்தில் குரல் கிடைக்கவில்லை.' }
}
const GOODS = ['tomato','potato','onion','banana','milk','mango','spinach','apple']
const PHOTOS = {
  buy: ['Farm vegetables.jpg','Cloud2225','BY-SA 4.0',500],
  sell: ['Street vegetable vendor in India.jpg','amanjeev','BY-SA 3.0',960],
  tomato: ['Tomato (1).jpg','Renee Comet / NCI','PD',330],
  potato: ['Potato.JPG','Wikimedia Commons contributor','PD',330],
  onion: ['Onions 700x530.jpg','Rfc1394','PD',330],
  banana: ['Banana.arp.750pix.jpg','Arpingstone','PD',330],
  milk: ['Glass of Milk (33657535532).jpg','NIAID','BY 2.0',250],
  mango: ['Mango (1).jpg','Renee Comet / NCI','PD',330],
  spinach: ['Spinach bunches in a stack.jpg','Veronicasgardentracker','CC0',330],
  apple: ['Apple (1).jpg','Renee Comet / NCI','PD',330],
}
const PHOTO_COPY = {en:['Photo credits','Example photographs, not FerryWala seller listings.'],hi:['फ़ोटो का श्रेय','उदाहरण के फ़ोटो, असली फ़ेरीवाला लिस्टिंग नहीं।'],ta:['படங்களுக்கான நன்றி','மாதிரி புகைப்படங்கள்; உண்மையான ஃபெரிவாலா பட்டியல்கள் அல்ல.']}
function filePage(name) { return 'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(name.replaceAll(' ','_')) }
function licenseUrl(license) {
  if(license==='PD') return 'https://creativecommons.org/publicdomain/mark/1.0/'
  if(license==='CC0') return 'https://creativecommons.org/publicdomain/zero/1.0/'
  const [type,version]=license.toLowerCase().split(' ')
  return 'https://creativecommons.org/licenses/'+type+'/'+version+'/'
}
function Photo({ name, priority=false }) {
  const [failed,setFailed]=useState(false)
  const [file,,,width]=PHOTOS[name]
  const src='https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(file.replaceAll(' ','_'))+'?width='+width
  return <span className={'sh-photo sh-photo-'+name} aria-hidden="true">
    {!failed&&<img src={src} alt="" width={width} height={Math.round(width*.68)} loading={priority?'eager':'lazy'} decoding="async" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>}
  </span>
}
function PhotoCredits({lang}) {
  const copy=PHOTO_COPY[lang]||PHOTO_COPY.en
  return <details className="sh-photo-credits"><summary>{copy[0]}</summary><p>{copy[1]} Images resized / displayed with CSS.</p><ul>{Object.entries(PHOTOS).map(([key,[file,author,license]])=><li key={key}><a href={filePage(file)} target="_blank" rel="noreferrer">{file}</a> — {author} · <a href={licenseUrl(license)} target="_blank" rel="noreferrer">{license}</a></li>)}</ul></details>
}
const clean = s => s.normalize('NFC').toLowerCase().trim()
// Keep the transcript editable. When exactly one known product is spoken, extract
// only that product for the existing vendor-search endpoint, not a quantity or order.
function suggestedQuery(raw) {
  const s=clean(raw)
  const hits=Object.entries(PRODUCT_NAMES).filter(([name,labels]) => [name,...Object.values(labels)].some(word => {
    const q=clean(word)
    return /^[a-z]+$/.test(q) ? new RegExp('(?:^|[^a-z])'+q+'(?:s|es)?(?:$|[^a-z])').test(s) : s.includes(q)
  }))
  return hits.length===1 ? hits[0][0] : raw.trim().slice(0,60)
}

function StoryArt({ step }) {
  return <svg className="sh-story-art" viewBox="0 0 330 144" aria-hidden="true">
    <rect width="330" height="144" rx="14" fill="#e9e3d0"/>
    <path d="M0 109h330" stroke="#b9ab90" strokeWidth="33"/><path d="M0 109h330" stroke="#fff5dd" strokeWidth="2" strokeDasharray="9 7"/>
    {[27,111,195,267].map((x,i)=><g key={x} className={step>=1&&i>1?'sh-story-lit':''}>
      <rect x={x} y="35" width="42" height="43" rx="2" fill="#d2b78a"/><path d={'M'+(x-4)+' 36l25-22 25 22z'} fill="#a2583f"/><rect x={x+17} y="52" width="11" height="26" fill="#856b4e"/>
      {step>=0&&i>1&&<g><circle cx={x+21} cy="13" r="11" fill="#fffaf0"/><circle cx={x+21} cy="13" r="6" fill="#c95338"/></g>}
    </g>)}
    {step>=1&&<ellipse cx="252" cy="54" rx="75" ry="44" fill="#d99336" opacity=".23" className="sh-story-demand"/>}
    {step>=2&&<path d="M45 109H252V82" fill="none" stroke="#38634b" strokeWidth="4" strokeDasharray="7 5"/>}
    <g className="sh-story-cart" style={{transform:'translateX('+(step===2?224:12)+'px)'}}><path d="M0 84h52l-5 9H-5z" fill="#b5573e"/><path d="M2 93v19m44-19v19" stroke="#8c6745" strokeWidth="2"/><rect x="-1" y="105" width="50" height="13" rx="2" fill="#ad7846"/>{[7,19,31,42].map(x=><circle key={x} cx={x} cy="103" r="5" fill="#cb5136"/>)}<circle cx="9" cy="122" r="6" fill="#32463a"/><circle cx="39" cy="122" r="6" fill="#32463a"/></g>
  </svg>
}
export default function SimpleHome() {
 const { lang, chosen, setLang, languages, speechLang, pname, t }=useI18n()
 const { user }=useAuth()
 const nav=useNavigate()
 const c=COPY[lang]||COPY.en
 const [screen,setScreen]=useState('home')
 const [choosing,setChoosing]=useState(false)
 const [query,setQuery]=useState('')
 const [heard,setHeard]=useState('')
 const [notice,setNotice]=useState('')
 const [recording,setRecording]=useState(false)
 const [reading,setReading]=useState(false)
 const [step,setStep]=useState(0)
 const stopRef=useRef(null)
 const recognitionId=useRef(0)
 const voiceId=useRef(0)
 const heading=useRef(null)
 useEffect(()=>()=>{ recognitionId.current++; voiceId.current++; stopRef.current?.(); stopSpeaking() },[])
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[screen,choosing,chosen])
 function silence(){voiceId.current++; stopSpeaking(); setReading(false)}
 function cancelMic(){recognitionId.current++; stopRef.current?.(); stopRef.current=null; setRecording(false)}
 function read(text,code=speechLang, failure=c.voiceOff){
   cancelMic()
   if(reading){silence();return}
   setNotice('')
   const id=++voiceId.current
   setReading(true)
   if(!speak(text,code,{onEnd:()=>{if(id===voiceId.current)setReading(false)}})){setReading(false);setNotice(failure)}
 }
 function go(screenName){cancelMic();silence();setNotice('');setScreen(screenName);setQuery('');setHeard('')}
 function choose(code){cancelMic();silence();setNotice('');setLang(code);setChoosing(false)}
 function record(){
   if(recording){cancelMic();return}
   if(!canListen){setNotice(c.voiceFail);return}
   silence();setNotice('');setHeard('');setRecording(true)
   const id=++recognitionId.current
   stopRef.current=listen(speechLang,{
    onResult:raw=>{if(id!==recognitionId.current)return;setHeard(raw);setQuery(suggestedQuery(raw));setRecording(false)},
    onError:()=>{if(id===recognitionId.current){setNotice(c.noSpeech);setRecording(false)}},
    onEnd:()=>{if(id===recognitionId.current){setRecording(false);stopRef.current=null}}
   })
 }
 function search(q){cancelMic();silence();const text=q.trim().slice(0,60);nav('/vendors'+(text?'?q='+encodeURIComponent(text):''))}
 const sellTo=user?.role==='VENDOR'?homeFor(user):'/register?role=VENDOR'
 const sellerLogin=user?.role==='VENDOR'?homeFor(user):'/login'
 if(!chosen||choosing) return <div className="sh-home sh-language"><section className="sh-panel">
   <Icon name="globe" size={44}/><h1 tabIndex={-1} ref={heading}>अपनी भाषा चुनें<br/>உங்கள் மொழியைத் தேர்ந்தெடுங்கள்<br/>Choose your language</h1>
   <div className="sh-lang-list">{languages.map(l=><div key={l.code} lang={l.code}><button type="button" onClick={()=>choose(l.code)}><b>{l.native}</b><Icon name="chevron"/></button><button type="button" aria-label={COPY[l.code].pre} onClick={()=>read(COPY[l.code].pre,l.speech,COPY[l.code].voiceOff)}><Icon name="speaker" size={29}/></button></div>)}</div>
   {notice&&<p role="status">{notice}</p>}
 </section></div>
 return <div className="sh-home">
  <div className="sh-inner">
   <header className="sh-head"><button className="sh-language-btn" type="button" onClick={()=>{cancelMic();silence();setNotice('');setChoosing(true)}}><Icon name="globe"/>{languages.find(l=>l.code===lang)?.native}<Icon name="chevron" size={17}/></button>{screen!=='home'&&<button className="sh-back" onClick={()=>go('home')} type="button">{c.back}</button>}{user&&<Link className="sh-back" to={homeFor(user)}>{c.dashboard}</Link>}</header>
   {screen==='home'&&<>
    <section className="sh-greeting"><p>{c.hello}</p><h1 ref={heading} tabIndex={-1}>{c.title}</h1><button className="sh-listen" type="button" aria-pressed={reading} onClick={()=>read(c.guide)}><Icon name={reading?'stop':'speaker'} size={26}/>{reading?c.stop:c.listen}</button></section>
    <div className="sh-role-grid"><button className="sh-role sh-buy" type="button" onClick={()=>go('buy')}><Photo name="buy" priority/><h2>{c.buy}</h2><p>{c.buyHelp}</p><span className="sh-role-arrow"><Icon name="chevron" size={24}/></span></button><button className="sh-role sh-sell" type="button" onClick={()=>go('sell')}><Photo name="sell" priority/><h2>{c.sell}</h2><p>{c.sellHelp}</p><span className="sh-role-arrow"><Icon name="chevron" size={24}/></span></button></div>
   </>}
   {screen==='buy'&&<section className="sh-panel sh-buy-panel"><h1 ref={heading} tabIndex={-1}>{c.need}</h1>
    <button className="sh-listen" type="button" aria-pressed={reading} onClick={()=>read(c.buyVoice)}><Icon name={reading?'stop':'speaker'}/>{reading?c.stop:c.listen}</button>
    <button className={'sh-mic '+(recording?'active':'')} type="button" aria-pressed={recording} onClick={record}><Icon name={recording?'stop':'mic'} size={39}/><b>{recording?c.hearing:c.say}</b></button>
    {canListen&&<p className="sh-privacy">{c.privacy}</p>}
    {heard&&<p className="sh-heard" role="status">{heard}</p>}
    <form className="sh-search" onSubmit={e=>{e.preventDefault();search(query)}}><label htmlFor="sh-query">{c.edit}</label><input id="sh-query" value={query} onChange={e=>setQuery(e.target.value)} maxLength={60}/><button className="sh-primary" type="submit" disabled={!query.trim()}><Icon name="search"/>{c.search}</button></form>
    <div className="sh-goods">{GOODS.map(key=><button key={key} type="button" onClick={()=>search(key)}><Photo name={key}/><b>{pname(key.charAt(0).toUpperCase()+key.slice(1))}</b></button>)}</div>
    <button className="sh-primary" type="button" onClick={()=>search('')}><Icon name="pin"/>{c.all}</button>
   </section>}
   {screen==='sell'&&<section className="sh-panel sh-sell-panel"><Photo name="sell" priority/><h1 ref={heading} tabIndex={-1}>{c.seller}</h1><p>{c.sellerText}</p><button className="sh-listen" type="button" aria-pressed={reading} onClick={()=>read(c.sellVoice)}><Icon name={reading?'stop':'speaker'}/>{reading?c.stop:c.listen}</button><Link className="sh-primary" to={sellTo}>{user?.role==='VENDOR'?c.dashboard:c.join}<Icon name="chevron"/></Link>{!user&&<Link className="sh-back" to={sellerLogin}>{c.signin}</Link>}</section>}
   {notice&&<p role="status" className="sh-notice">{notice}</p>}
   {screen==='home'&&<section className="sh-story"><h2>{c.story}</h2><StoryArt step={step}/><div className="sh-story-caption"><span className="sh-story-number">{step+1}/3</span><p aria-live="polite">{c.step[step]}</p><button className="sh-story-audio" type="button" aria-label={c.listen} disabled={!canSpeak} onClick={()=>read(c.step[step])}><Icon name={reading?'stop':'speaker'}/></button></div><button className="sh-next" type="button" onClick={()=>{silence();setStep(s=>(s+1)%3)}}>{step===2?c.replay:c.next}<Icon name="chevron"/></button><small>{t('scene.demo')} · {t('scene.note')}</small></section>}
   <PhotoCredits lang={lang}/><footer className="sh-footer"><Link to="/?mode=details">{c.details}<Icon name="chevron" size={18}/></Link><Link to="/privacy">{t('land.privacy')}</Link><span lang="en">Developed by Manish Yadav</span></footer>
  </div>
 </div>
}
