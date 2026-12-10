// Read-aloud and voice input using the browser's built-in speech support.
// Nothing is sent to FerryWala servers. Support varies (voice input is mainly Chrome/Android),
// so every caller must check `canSpeak` / `canListen` and keep a text fallback.

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

const Recognition = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null
export const canListen = !!Recognition

let speechRequest = 0
const canonical = s => String(s||'').replaceAll('_','-').toLowerCase()
function pickVoice(lang) {
  const voices=window.speechSynthesis.getVoices()
  const target=canonical(lang)
  const base=target.split('-')[0]
  // Never speak Tamil text using an unrelated language. UK English gets
  // an exact match first, then another English voice only if necessary.
  return voices.find(v=>canonical(v.lang)===target) || voices.find(v=>canonical(v.lang).split('-')[0]===base) || null
}

// Voice lists are often empty until the first voiceschanged event.
export function speak(text, lang, { onEnd, onError } = {}) {
  if (!canSpeak || !text) return false
  stopSpeaking()
  const request=++speechRequest
  const synth=window.speechSynthesis
  let timer
  const finish=()=>{if(request===speechRequest)onEnd?.()}
  const fail=()=>{if(request===speechRequest){onError?.('voice-unavailable');onEnd?.()}}
  function cleanup(){clearTimeout(timer);synth.removeEventListener('voiceschanged',ready)}
  function start() {
    cleanup()
    if(request!==speechRequest)return
    const voice=pickVoice(lang)
    if(!voice){fail();return}
    const u=new SpeechSynthesisUtterance(text)
    u.lang=lang
    u.voice=voice
    u.rate=.92
    u.onend=finish
    u.onerror=()=>fail()
    synth.speak(u)
    if(synth.paused)synth.resume()
  }
  function ready(){if(synth.getVoices().length)start()}
  if(synth.getVoices().length){if(!pickVoice(lang))return false;start()}
  else {synth.addEventListener('voiceschanged',ready);timer=setTimeout(start,1800)}
  return true
}

export function stopSpeaking() {
  speechRequest++
  if (canSpeak) window.speechSynthesis.cancel()
}

/** One utterance -> text. Returns a stop() function. */
export function listen(lang, { onResult, onEnd, onError }) {
  if (!Recognition) return () => {}
  const r = new Recognition()
  r.lang = lang
  r.interimResults = false
  r.maxAlternatives = 1
  r.onresult = (e) => onResult?.(e.results[0][0].transcript)
  r.onerror = (e) => onError?.(e.error)
  r.onend = () => onEnd?.()
  try { r.start() } catch { onEnd?.() }
  return () => { try { r.stop() } catch { /* already stopped */ } }
}
