import { createContext, useCallback, useContext, useState } from 'react'
import { getLang, setLang as persistLang, type LangCode } from './language'

import { EN } from './i18n/en'
import { HI } from './i18n/hi'
import { TA } from './i18n/ta'
import { TE } from './i18n/te'
import { BN } from './i18n/bn'
import { ML } from './i18n/ml'

const STRINGS: Record<LangCode, Record<string, string>> = {
  en: EN,
  hi: HI,
  ta: TA,
  te: TE,
  bn: BN,
  ml: ML,
}

export function t(key: string, lang?: LangCode): string {
  const l = lang || getLang()
  return STRINGS[l]?.[key] ?? STRINGS.en?.[key] ?? key
}

type Ctx = { lang: LangCode; setLang: (c: LangCode) => void }
const LangCtx = createContext<Ctx>({ lang: getLang(), setLang: (c) => { persistLang(c) } })

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LangCode>(getLang())
  const setLang = useCallback((c: LangCode) => { persistLang(c); setLangState(c) }, [])
  return <LangCtx.Provider value={{ lang, setLang }}>{children}</LangCtx.Provider>
}

export function useLang() {
  return useContext(LangCtx)
}

export function useT() {
  const { lang } = useLang()
  return (key: string) => t(key, lang)
}