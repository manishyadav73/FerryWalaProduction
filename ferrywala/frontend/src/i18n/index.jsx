import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import en from './en'
import hi from './hi'
import ta from './ta'
import { PRODUCT_NAMES } from './products'
import marketCopy from './marketCopy'
import directoryCopy from './directoryCopy'
import { homeSections } from './homeSections'

import { regionalLanguages, regionalDicts, plannedLanguages } from './regional'
const settingsKeys=['title','personal','save','password','current','new','confirm','mismatch','saved','passwordSaved','emailLocked']
const settingsRows={
 en:['Settings','Personal information','Save changes','Change password','Current password','New password','Confirm new password','Passwords do not match.','Profile saved.','Password updated.','Email is protected. Changing it requires a separate verification flow.'],
 hi:['सेटिंग्स','व्यक्तिगत जानकारी','बदलाव सहेजें','पासवर्ड बदलें','पुराना पासवर्ड','नया पासवर्ड','नया पासवर्ड दोबारा लिखें','पासवर्ड एक जैसे नहीं हैं।','जानकारी सहेज ली गई।','पासवर्ड बदल गया।','ईमेल बदलने के लिए अलग सत्यापन ज़रूरी है।'],
 ta:['அமைப்புகள்','தனிப்பட்ட தகவல்கள்','மாற்றங்களைச் சேமிக்கவும்','கடவுச்சொல்லை மாற்றவும்','தற்போதைய கடவுச்சொல்','புதிய கடவுச்சொல்','புதிய கடவுச்சொல்லை உறுதிப்படுத்தவும்','கடவுச்சொற்கள் பொருந்தவில்லை.','தகவல் சேமிக்கப்பட்டது.','கடவுச்சொல் மாற்றப்பட்டது.','மின்னஞ்சலை மாற்ற தனி சரிபார்ப்பு தேவை.']
}
const settings=code=>Object.fromEntries(settingsKeys.map((k,i)=>['settings.'+k,settingsRows[code][i]]))
const base = { en:{...en,...settings('en')}, hi:{...hi,...settings('hi')}, ta:{...ta,...settings('ta')}, ...regionalDicts }
const DICTS = Object.fromEntries(Object.entries(base).map(([code,dict])=>[code,{...dict,...homeSections[code],...marketCopy[code],...directoryCopy[code]}]))
const source = DICTS.en
const KEY = 'fw_lang'

/** Add a language: create i18n/<code>.js with the same keys, import it above, and list it here. */
// eslint-disable-next-line react-refresh/only-export-components
export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English', speech: 'en-GB', preview: 'Choose English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', speech: 'hi-IN', preview: 'हिन्दी चुनें' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்', speech: 'ta-IN', preview: 'தமிழைத் தேர்ந்தெடுங்கள்' },
  ...regionalLanguages,
]

const I18nContext = createContext(null)

function stored() {
  try {
    const v = localStorage.getItem(KEY)
    return DICTS[v] ? v : null
  } catch { return null }
}

function guess() {
  const n = (typeof navigator !== 'undefined' && navigator.language) || 'en'
  const c = n.split('-')[0].toLowerCase()
  return DICTS[c] ? c : 'en'
}

const fill = (s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`)) : s)

// Words for the part of day, used to say "5 PM" the way people actually say it.
function hourWord(lang, h) {
  const p = h >= 4 && h < 12 ? 0 : h >= 12 && h < 16 ? 1 : h >= 16 && h < 20 ? 2 : 3
  return t0(lang, `time.part${p}`)
}
function t0(lang, key) {
  return DICTS[lang][key] ?? source[key] ?? key
}

export function LanguageProvider({ children }) {
  const [saved, setSaved] = useState(stored)
  const lang = saved ?? guess()

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr'
  }, [lang])

  const setLang = useCallback((code) => {
    if (!DICTS[code]) return
    setSaved(code)
    try { localStorage.setItem(KEY, code) } catch { /* private mode */ }
  }, [])

  const value = useMemo(() => {
    const t = (key, vars) => fill(DICTS[lang][key] ?? source[key] ?? key, vars)
    const hour = (h) => {
      const x = ((Math.round(h) % 24) + 24) % 24
      const h12 = x % 12 === 0 ? 12 : x % 12
      if (lang === 'en' || !DICTS[lang]['time.hour']) return `${h12} ${x < 12 ? 'AM' : 'PM'}`
      return fill(t0(lang, 'time.hour'), { part: hourWord(lang, x), n: h12 })
    }
    return {
      lang,
      chosen: saved !== null,
      setLang,
      languages: LANGUAGES,
      plannedLanguages,
      speechLang: LANGUAGES.find((l) => l.code === lang).speech,
      t,
      has: (key) => key in DICTS[lang] || key in source,
      hour,
      windowLabel: (w) => (w ? `${hour(w.startHour)} – ${hour(w.endHour)}` : ''),
      pname: (name) => {
        if (!name || lang === 'en') return name
        const product = String(name).trim().toLowerCase()
        const marketKey = 'hero.q.'+product
        if (marketKey in DICTS[lang]) return DICTS[lang][marketKey]
        if ('product.'+product in DICTS[lang]) return DICTS[lang]['product.'+product]
        const hit = PRODUCT_NAMES[product]
        return hit?.[lang] ?? name
      },
      errMsg: (err) => (err?.code && key_(`err.${err.code}`, lang) ? t(`err.${err.code}`) : err?.message || t('err.generic')),
      ago: (iso) => {
        if (!iso) return ''
        const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
        if (s < 45) return t('time.justNow')
        if (s < 3600) return t('time.min', { n: Math.round(s / 60) })
        if (s < 86400) return t('time.hr', { n: Math.round(s / 3600) })
        return t('time.day', { n: Math.round(s / 86400) })
      },
      dist: (d) => (d == null ? '' : d < 1 ? `${Math.round(d * 1000)} ${t('unit.m')}` : `${d.toFixed(1)} ${t('unit.km')}`),
    }
  }, [lang, saved, setLang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

function key_(key, lang) {
  return key in DICTS[lang] || key in source
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n() {
  return useContext(I18nContext)
}
