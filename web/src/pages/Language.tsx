import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getLang, setLang, speakText } from '../lib/language'
import { useLang, useT } from '../lib/i18n'

type Lang = {
  code: string
  native: string
  english: string
  speech: string
  greeting: string
}

const LANGS: Lang[] = [
  { code: 'hi', native: 'हिन्दी', english: 'Hindi', speech: 'hi-IN', greeting: 'नमस्ते! आइए शुरू करें' },
  { code: 'ta', native: 'தமிழ்', english: 'Tamil', speech: 'ta-IN', greeting: 'வணக்கம்! தொடங்குவோம்' },
  { code: 'te', native: 'తెలుగు', english: 'Telugu', speech: 'te-IN', greeting: 'నమస్తే! ప్రారంభిద్దాం' },
  { code: 'bn', native: 'বাংলা', english: 'Bengali', speech: 'bn-IN', greeting: 'নমস্কার! শুরু করা যাক' },
  { code: 'ml', native: 'മലയാളം', english: 'Malayalam', speech: 'ml-IN', greeting: 'നമസ്കാരം! തുടങ്ങാം' },
  { code: 'en', native: 'English', english: 'English', speech: 'en-IN', greeting: 'Hello! Let us begin' },
]

export default function Language() {
  const [selected, setSelected] = useState<Lang>(() => LANGS.find((l) => l.code === getLang()) || LANGS[0])
  const navigate = useNavigate()
  const { setLang: setLangCtx } = useLang()
  const t = useT()

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between px-page-margin py-gutter-xl gap-gutter-xl">
      <header className="flex flex-col items-center text-center gap-gutter-md pt-gutter-sm">
        {/* Same CraftGenie logo as the phone app and the other web screens. */}
        <img
          src="/logo-mark.png"
          alt="CraftGenie logo"
          className="w-16 h-16 object-contain"
        />
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-display text-display-lg-mobile text-light-on-surface text-balance">
            CraftGenie
          </h1>
          <p className="font-title text-title-md text-light-on-surface">
            {t('Choose Your Language')}
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {t('Tap any language to hear CraftGenie speak in your voice.')}
          </p>
        </div>
      </header>

      <main className="grid grid-cols-2 gap-gutter-md">
        {LANGS.map((l) => {
          const isSel = selected.code === l.code
          return (
            <button
              type="button"
              key={l.code}
              onClick={() => {
                setSelected(l)
                setLang(l.code as any)
                setLangCtx(l.code as any)
                speakText(l.greeting)
              }}
              className={`rounded-lg p-gutter-lg flex flex-col gap-gutter-xs text-left transition-colors ${isSel ? 'bg-light-primary/5 border-2 border-light-primary shadow-[0_6px_18px_-4px_rgba(0,84,84,0.16)]' : 'bg-light-surface-container-lowest border border-light-outline-variant/50 shadow-[0_4px_14px_-4px_rgba(0,0,0,0.05)] hover:bg-light-surface-container-low'}`}
            >
              <span className="flex items-center justify-between w-full">
                <span className="font-title text-title-lg text-light-on-surface">{l.native}</span>
                {isSel ? (
                  <span className="material-symbols-outlined text-light-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">check_circle</span>
                ) : (
                  <span className="material-symbols-outlined text-light-on-surface-variant text-[20px]" aria-hidden="true">radio_button_unchecked</span>
                )}
              </span>
              <span className="font-body text-body-md text-light-on-surface-variant">{l.english}</span>
            </button>
          )
        })}
      </main>

      <footer className="pt-gutter-sm">
        <button
          type="button"
          onClick={() => {
            setLang(selected.code as any)
            setLangCtx(selected.code as any)
            navigate('/welcome')
          }}
          className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)] inline-flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container"
        >
          <span className="font-label text-label-lg">{t('Continue in {lang}').replace('{lang}', selected.native)}</span>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_forward</span>
        </button>
      </footer>
    </div>
  )
}
