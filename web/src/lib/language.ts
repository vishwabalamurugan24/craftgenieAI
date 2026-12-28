export type LangCode = 'hi' | 'ta' | 'te' | 'bn' | 'mr' | 'en'

export const LANG_SPEECH: Record<LangCode, string> = {
  hi: 'hi-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  bn: 'bn-IN',
  mr: 'mr-IN',
  en: 'en-IN',
}

const KEY = 'craftgenie_lang_v1'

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

export function getSpeechLang(): string {
  return LANG_SPEECH[getLang()]
}
