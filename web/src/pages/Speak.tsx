import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toDescription } from '../lib/api'
import { useT } from '../lib/i18n'
import { speakText, getLangNative } from '../lib/language'
import { setDraft, type DescriptionOption } from '../lib/draft'
import BrandLogo from '../components/BrandLogo'

function extFromMime(mime: string) {
  if (mime.includes('ogg')) return 'ogg'
  if (mime.includes('mp4') || mime.includes('m4a')) return 'm4a'
  if (mime.includes('wav')) return 'wav'
  return 'webm'
}

function fmt(sec: number) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0')
  const s = Math.floor(sec % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function Speak() {
  const navigate = useNavigate()
  const t = useT()
  const speakHelp = () =>
    speakText(t('Tap the big microphone button and speak about your craft. Say what it is made of, its size, and how you made it. When you stop, we write down what you said. Then tap Next to set a fair price.'))
  const [recording, setRecording] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [audioUrl, setAudioUrl] = useState('')
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [transcript, setTranscript] = useState('')
  const [language, setLanguage] = useState('')
  const [options, setOptions] = useState<DescriptionOption[]>([])
  const [playing, setPlaying] = useState(false)

  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<number | null>(null)
  const startedAtRef = useRef(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  const describe = async (blob: Blob, mime: string) => {
    setProcessing(true)
    setError('')
    try {
      const data = await toDescription(blob, `recording.${extFromMime(mime)}`)
      const opts: DescriptionOption[] = Array.isArray(data.options) && data.options.length
        ? data.options
        : [{ style: 'simple', en: data.description_en || '', hi: data.description_hi || '', tags: data.tags || [] }]
      setTranscript(data.transcript || '')
      setLanguage(data.detected_language || '')
      setOptions(opts)
      setDraft({
        transcript: data.transcript || '',
        language: data.detected_language || '',
        options: opts,
        selectedIndex: 0,
        cleanedDescription: opts[0]?.en || '',
      })
    } catch (e: any) {
      setError(e?.message || t('Could not create the description.'))
    } finally {
      setProcessing(false)
    }
  }

  const startRecording = async () => {
    setError('')
    setTranscript('')
    setLanguage('')
    setOptions([])
    setAudioUrl('')
    setPlaying(false)
    setElapsed(0)
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(t('This browser cannot record audio.'))
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : ''
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream)
      recorderRef.current = rec
      chunksRef.current = []
      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data)
      }
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' })
        setAudioUrl(URL.createObjectURL(blob))
        if (blob.size === 0) {
          setError(t('The recording is empty. Please try again.'))
          return
        }
        void describe(blob, rec.mimeType || 'audio/webm')
      }
      startedAtRef.current = Date.now()
      setRecording(true)
      timerRef.current = window.setInterval(() => setElapsed(Math.floor((Date.now() - startedAtRef.current) / 1000)), 250)
      rec.start()
    } catch (e: any) {
      setError(e?.message || t('Could not start the microphone. Check browser permission.'))
    }
  }

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    setElapsed(Math.floor((Date.now() - startedAtRef.current) / 1000))
    setRecording(false)
    recorderRef.current?.stop()
  }

  const togglePlay = () => {
    const el = audioRef.current
    if (!el) return
    if (playing) {
      el.pause()
    } else {
      el.currentTime = 0
      void el.play()
    }
  }

  const goNext = () => {
    if (options.length === 0) {
      setError(t('Record and wait for the description first.'))
      return
    }
    navigate('/price')
  }

  const hasRecording = !!audioUrl
  const bars = [3, 5, 4, 6, 3, 5, 2, 4, 3]

  const statusText = processing
    ? t('Making descriptions…')
    : recording
      ? t('Recording… tap to stop')
      : options.length > 0
        ? t('Voice note ready — continue when you like')
        : hasRecording
          ? t('Tap Play to check your voice note')
          : t('Tap the mic and speak about your craft')

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between">
      <div>
        <header className="sticky top-0 z-20 bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('/snap')}
              aria-label={t('Back to Snap')}
              className="w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 shadow-sm inline-flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_back</span>
            </button>
            <BrandLogo />
            <button
              type="button"
              onClick={speakHelp}
              className="min-h-[36px] px-gutter-md rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm shadow-sm inline-flex items-center gap-gutter-xs"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">volume_up</span>
              <span className="font-label text-label-sm">{t('Help')}</span>
            </button>
          </div>
          <span className="font-label text-label-lg text-light-on-surface text-center">{t('Step 2 of 5 • SPEAK')}</span>
          <div className="grid grid-cols-5 gap-gutter-xs" aria-label={t("Step progress")}>
            <div className="h-1.5 rounded-full bg-light-primary" />
            <div className="h-1.5 rounded-full bg-light-primary" />
            <div className="h-1.5 rounded-full bg-light-surface-container-highest" />
            <div className="h-1.5 rounded-full bg-light-surface-container-highest" />
            <div className="h-1.5 rounded-full bg-light-surface-container-highest" />
          </div>
        </header>

        <main className="px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
              {t('Tell Us About Your Craft')}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t('Speak naturally in हिन्दी: what it is made of, size, and how you crafted it.')}
            </p>
          </div>

          <section className="bg-gradient-to-b from-light-surface-container-lowest to-light-surface-container-low border border-light-outline-variant/50 rounded-xl p-gutter-xl shadow-[0_8px_24px_-6px_rgba(0,84,84,0.1)] flex flex-col items-center text-center gap-gutter-md">
            <button
              type="button"
              onClick={recording ? stopRecording : startRecording}
              disabled={processing}
              aria-label={recording ? t('Stop recording') : t('Record voice note')}
              className={`w-24 h-24 rounded-full text-light-on-primary shadow-[0_12px_28px_-4px_rgba(0,84,84,0.45)] inline-flex items-center justify-center border-4 border-light-surface-container-lowest active:scale-95 transition-transform disabled:opacity-60 ${recording ? 'bg-light-error' : 'bg-gradient-to-br from-light-primary to-light-primary-container'}`}
            >
              <span className="material-symbols-outlined text-[40px]" aria-hidden="true">
                {recording ? 'stop' : 'mic'}
              </span>
            </button>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-title text-title-md text-light-on-surface">
                {recording ? t('Tap Mic to Stop') : hasRecording ? t('Tap Mic to Record Again') : t('Tap Mic to Record')}
              </span>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {fmt(elapsed)} {recording ? 'recording…' : hasRecording ? 'recorded' : ''}
              </span>
            </div>

            <div className="w-full bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-full p-gutter-sm pr-gutter-lg shadow-sm flex items-center gap-gutter-md">
              <button
                type="button"
                onClick={togglePlay}
                disabled={!hasRecording}
                aria-label={playing ? t('Pause recorded voice note') : t('Play recorded voice note')}
                className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0 disabled:opacity-40"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {playing ? 'pause' : 'play_arrow'}
                </span>
              </button>
              <div className="flex-1 flex items-center gap-1 h-6" aria-hidden="true">
                {bars.map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h * 4}px` }}
                    className={`w-1 rounded-full ${recording || i < (hasRecording ? 6 : 0) ? 'bg-light-primary' : 'bg-light-outline-variant'}`}
                  />
                ))}
              </div>
              <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                {fmt(elapsed)}
              </span>
            </div>
            <p className="font-label text-label-md text-light-primary">{statusText}</p>
            {audioUrl && (
              <audio
                ref={audioRef}
                src={audioUrl}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onEnded={() => setPlaying(false)}
                className="hidden"
              />
            )}
          </section>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-primary">
                {t('What We Heard')}{language ? ` (${language})` : ` (${getLangNative()})`}
              </span>
              <span className="font-label text-label-sm bg-light-primary/10 text-light-primary px-gutter-sm py-gutter-xs rounded-full">{t('Auto-transcribed')}</span>
            </div>
            {transcript ? (
              <p className="font-body text-body-lg text-light-on-surface text-pretty">“{transcript}”</p>
            ) : (
              <p className="font-body text-body-md text-light-on-surface-variant">
                {processing
                  ? t('Listening back to your voice note…')
                  : recording
                    ? t('Listening…')
                    : t('Your words will show here after you record.')}
              </p>
            )}
            {options.length > 0 && (
              <p className="font-mono text-mono-md text-success">
                {t('{n} description options ready.').replace('{n}', String(options.length))}
              </p>
            )}
          </section>

          {error && <p className="font-label text-label-md text-light-error">{error}</p>}
        </main>
      </div>

      <footer className="sticky bottom-0 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant/50 px-page-margin py-gutter-md">
        <button
          type="button"
          onClick={goNext}
          disabled={processing || recording || options.length === 0}
          className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)] inline-flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container disabled:opacity-50"
        >
          <span className="font-label text-label-lg">{t('Next: Set Fair Price')}</span>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_forward</span>
        </button>
      </footer>
    </div>
  )
}
