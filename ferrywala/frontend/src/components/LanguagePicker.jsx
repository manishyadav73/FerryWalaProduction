import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { speak, stopSpeaking } from '../lib/speech'
import Icon from './Icon'
import './WelcomeJourney.css'
const PREVIEW = { en: 'Choose English to use FerryWala in English.', hi: 'फ़ेरीवाला हिंदी में चलाने के लिए हिंदी वाला बटन दबाएँ।', ta: 'ஃபெரிவாலாவை தமிழில் பயன்படுத்த தமிழ் பொத்தானை அழுத்துங்கள்.' }
const UNAVAILABLE = { en: 'Voice unavailable on this device.', hi: 'इस फ़ोन पर आवाज़ उपलब्ध नहीं है।', ta: 'இந்த சாதனத்தில் குரல் கிடைக்கவில்லை.' }
export default function LanguagePicker({ onChoose }) {
  const { setLang, languages, lang, plannedLanguages } = useI18n()
  const first = useRef(null)
  const [notice,setNotice] = useState('')
  useEffect(() => { first.current?.focus(); return stopSpeaking }, [])
  return <main className="fw-language-screen">
    <section className="fw-language-card" aria-labelledby="fw-language-title">
      <span className="fw-language-globe"><Icon name="globe" size={38}/></span>
      <h1 id="fw-language-title">अपनी भाषा चुनें<br/>உங்கள் மொழியைத் தேர்ந்தெடுங்கள்<br/>Choose your language</h1>
      <div className="fw-language-options">{languages.map((l,i) => <div key={l.code} className="fw-language-option" lang={l.code}>
        <button ref={i === 0 ? first : null} type="button" className={l.code === lang ? 'suggested' : ''} onClick={() => { stopSpeaking(); setLang(l.code); onChoose() }}><b>{l.native}</b><small>{l.label}{l.partial ? ' · Preview / partial translation' : ''}</small><Icon name="chevron"/></button>
        <button type="button" className="fw-language-audio" aria-label={(PREVIEW[l.code] || l.preview)} onClick={() => { setNotice(''); if (!speak(PREVIEW[l.code] || l.preview,l.speech,{onError:()=>setNotice(UNAVAILABLE[l.code] || UNAVAILABLE.en)})) setNotice((UNAVAILABLE[l.code] || UNAVAILABLE.en)) }}><Icon name="speaker" size={28}/></button>
      </div>)}</div>
      {notice && <p role="status">{notice}</p>}
      <details><summary>More languages — translation pending</summary><p>{plannedLanguages.map(l=>l.native+' ('+l.label+')').join(' · ')}</p></details>
    </section>
  </main>
}
