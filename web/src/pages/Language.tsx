import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { setLang } from '../lib/language'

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
  { code: 'mr', native: 'मराठी', english: 'Marathi', speech: 'mr-IN', greeting: 'नमस्कार! चला सुरू करूया' },
  { code: 'en', native: 'English', english: 'English', speech: 'en-IN', greeting: 'Hello! Let us begin' },
]

function speak(text: string, lang: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = lang
  utter.rate = 0.95
  window.speechSynthesis.speak(utter)
}

export default function Language() {
  const [selected, setSelected] = useState<Lang>(LANGS[0])
  const navigate = useNavigate()

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between px-page-margin py-gutter-xl gap-gutter-xl">
      <header className="flex flex-col items-center text-center gap-gutter-md pt-gutter-sm">
        <div className="w-20 h-20 rounded-full bg-light-secondary-container p-0.5 shadow-[0_8px_20px_-4px_rgba(144,77,0,0.28)] overflow-hidden flex items-center justify-center">
          <img src="/mockup/language/image_1.png" alt="CraftGenie guide character" className="w-full h-full rounded-full object-cover border-2 border-light-surface-container-lowest" />
        </div>
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-display text-display-lg-mobile text-light-on-surface text-balance">
            Choose Your Language
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Tap any language to hear CraftGenie speak in your voice.
          </p>
        </div>
        <button
          type="button"
          onClick={() => speak(selected.greeting, selected.speech)}
          className="min-h-[40px] px-gutter-lg py-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md shadow-sm inline-flex items-center gap-gutter-xs"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">volume_up</span>
          <span className="font-label text-label-md">“{selected.greeting}”</span>
        </button>
      </header>

      <main className="grid grid-cols-2 gap-gutter-md">
        {LANGS.map((l) => {
          const isSel = selected.code === l.code
          return (
            <button
              type="button"
              key={l.code}
              onClick={() => setSelected(l)}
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
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation()
                  speak(l.greeting, l.speech)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    e.stopPropagation()
                    speak(l.greeting, l.speech)
                  }
                }}
                className={`inline-flex items-center gap-gutter-xs font-label text-label-sm pt-gutter-xs ${isSel ? 'text-light-primary' : 'text-light-on-surface-variant'}`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">play_circle</span>
                <span className="font-label text-label-sm">Hear sample</span>
              </span>
            </button>
          )
        })}
      </main>

      <footer className="pt-gutter-sm">
        <button
          type="button"
          onClick={() => {
            setLang(selected.code as any)
            navigate('/welcome')
          }}
          className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)] inline-flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container"
        >
          <span className="font-label text-label-lg">Continue in {selected.native}</span>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_forward</span>
        </button>
      </footer>
    </div>
  )
}
