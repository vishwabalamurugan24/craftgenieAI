export type LangCode = 'hi' | 'ta' | 'te' | 'bn' | 'ml' | 'en'

export const LANG_SPEECH: Record<LangCode, string> = {
  hi: 'hi-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  bn: 'bn-IN',
  ml: 'ml-IN',
  en: 'en-IN',
}

const KEY = 'craftgenie_lang_v2'

export function getLang(): LangCode {
  try {
    const value = localStorage.getItem(KEY)
    if (value && value in LANG_SPEECH) return value as LangCode
  } catch {
    // Storage unavailable.
  }
  return 'en'
}

export function setLang(code: LangCode) {
  try {
    localStorage.setItem(KEY, code)
  } catch {
    // Storage unavailable.
  }
}

export const LANG_NATIVE: Record<LangCode, string> = {
  hi: 'हिन्दी',
  ta: 'தமிழ்',
  te: 'తెలుగు',
  bn: 'বাংলা',
  ml: 'മലയാളം',
  en: 'English',
}

export function getSpeechLang(): string {
  return LANG_SPEECH[getLang()]
}

export function getLangNative(): string {
  return LANG_NATIVE[getLang()]
}

// Prefer a soft, female-sounding voice when available.
const FEMALE_HINTS = ['female', 'woman', 'zira', 'samantha', 'victoria', 'karen', 'tessa', 'moira', 'fiona', 'veena', 'lekha', 'raveena', 'aditi', 'heera', 'priya', 'salli', 'joanna', 'ivy', 'kendra', 'kimberly', 'amy', 'emma', 'olivia']

let currentAudio: HTMLAudioElement | null = null

function browserSpeak(text: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const clean = text.replace(/\*\*/g, '')
  const utter = new SpeechSynthesisUtterance(clean)
  const speechLang = getSpeechLang()
  utter.lang = speechLang
  const voices = window.speechSynthesis.getVoices()
  const langCode = speechLang.split('-')[0]
  const candidates = voices.filter((v) => v.lang === speechLang || v.lang.startsWith(langCode))
  let pick = candidates.find((v) => FEMALE_HINTS.some((h) => v.name.toLowerCase().includes(h)))
  if (!pick) pick = candidates.find((v) => v.lang === speechLang)
  if (!pick) pick = candidates[0]
  if (pick) utter.voice = pick
  utter.rate = 0.9
  utter.pitch = 1.05
  window.speechSynthesis.speak(utter)
}

export async function speakText(text: string) {
  const clean = text.replace(/\*\*/g, '').trim()
  if (!clean) return
  // stop any previous audio
  if (currentAudio) {
    try { currentAudio.pause() } catch {}
    currentAudio = null
  }
  const raw = (import.meta as any).env?.VITE_BACKEND_URL || 'http://127.0.0.1:8000'
  let backend = String(raw).trim().replace(/\/+$/, '')
  while (backend.endsWith('.')) backend = backend.slice(0, -1)
  const lang = getLang()
  try {
    const url = `${backend}/api/tts?text=${encodeURIComponent(clean)}&lang=${encodeURIComponent(lang)}`
    const res = await fetch(url)
    if (!res.ok) throw new Error('tts failed')
    const blob = await res.blob()
    const audioUrl = URL.createObjectURL(blob)
    const audio = new Audio(audioUrl)
    currentAudio = audio
    audio.onended = () => { URL.revokeObjectURL(audioUrl); if (currentAudio === audio) currentAudio = null }
    await audio.play()
  } catch {
    browserSpeak(clean)
  }
}
