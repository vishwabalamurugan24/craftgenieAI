import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cleanImage, isTimeout } from '../lib/api'
import { compressPhoto, setDraft } from '../lib/draft'
import { useT } from '../lib/i18n'
import { speakText } from '../lib/language'
import BrandLogo from '../components/BrandLogo'

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read the photo.'))
    reader.readAsDataURL(file)
  })
}

type BackgroundMode = 'studio' | 'transparent' | 'ai'

// AI Background is the default. If it fails, the page quietly falls back to studio.
const DEFAULT_BACKGROUND: BackgroundMode = 'ai'

export default function Snap() {
  const navigate = useNavigate()
  const t = useT()
  const speakHelp = () =>
    speakText(t('Take a photo of your craft, or pick one from the gallery. The background is removed for you. Then tap Next to describe it by voice.'))
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [original, setOriginal] = useState('')
  const [sourcePhoto, setSourcePhoto] = useState('')
  const [cleaned, setCleaned] = useState('')
  const [studioPhoto, setStudioPhoto] = useState('')
  const [transparentPhoto, setTransparentPhoto] = useState('')
  const [aiPhoto, setAiPhoto] = useState('')
  const [background, setBackground] = useState<BackgroundMode>('studio')
  const [processing, setProcessing] = useState(false)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const runCleanup = async (
    source: string,
    originalUrl: string,
    mode: BackgroundMode = 'studio',
    initial = false,
  ): Promise<boolean> => {
    setError('')
    setNote('')
    setProcessing(true)
    const label = (missing = false) =>
      mode === 'ai'
        ? t('Could not make the AI background.')
        : mode === 'transparent'
          ? t('Could not make the transparent photo.')
          : initial
            ? t(
                missing
                  ? 'Background cleanup did not return a photo. Using the original photo.'
                  : 'Background cleanup did not work. Using the original photo.',
              )
            : t('Could not make the studio background.')
    const fail = (message: string) => {
      if (initial) {
        setCleaned(originalUrl)
        setNote(message)
      } else {
        setError(message)
      }
    }
    try {
      let res
      try {
        res = await cleanImage(source, mode, mode === 'ai' ? 55000 : undefined)
      } catch (e) {
        if (mode === 'ai' || !isTimeout(e)) throw e
        res = await cleanImage(source, mode) // retry once on timeout, like the phone app
      }
      if (!res.cleaned_image) {
        fail(label(true))
        return false
      }
      const url = `data:image/png;base64,${res.cleaned_image}`
      if (mode === 'studio') setStudioPhoto(url)
      else if (mode === 'transparent') setTransparentPhoto(url)
      else setAiPhoto(url)
      setBackground(mode)
      setCleaned(url)
      return true
    } catch (e: any) {
      const reason = String(e?.message || '').trim()
      const base = label()
      fail(reason ? `${base} (${reason})` : base)
      return false
    } finally {
      setProcessing(false)
    }
  }

  const selectBackground = (mode: BackgroundMode) => {
    if (processing || background === mode) return
    if (!studioPhoto && !transparentPhoto && !aiPhoto) return
    setError('')
    setNote('')
    const cached = mode === 'studio' ? studioPhoto : mode === 'transparent' ? transparentPhoto : aiPhoto
    if (cached) {
      setBackground(mode)
      setCleaned(cached)
      return
    }
    if (sourcePhoto && original) void runCleanup(sourcePhoto, original, mode)
  }

  const runDefaultCleanup = async (source: string, originalUrl: string) => {
    if (DEFAULT_BACKGROUND === 'ai') {
      const ok = await runCleanup(source, originalUrl, 'ai')
      if (!ok) await runCleanup(source, originalUrl, 'studio', true) // quiet fallback
    } else {
      await runCleanup(source, originalUrl, DEFAULT_BACKGROUND, true)
    }
  }

  const onPick = async (file: File | null | undefined) => {
    if (!file) return
    setError('')
    setNote('')
    if (!file.type.startsWith('image/')) {
      setError(t('Please choose an image file.'))
      return
    }
    setProcessing(true)
    setCleaned('')
    setStudioPhoto('')
    setTransparentPhoto('')
    setAiPhoto('')
    setBackground('studio')
    try {
      const dataUrl = await readAsDataUrl(file)
      setOriginal(dataUrl)
      // Shrink large phone photos before upload so cleanup finishes quickly.
      const small = await compressPhoto(dataUrl, 1024, 0.75)
      setSourcePhoto(small)
      await runDefaultCleanup(small, dataUrl)
    } catch (e: any) {
      setError(e?.message || t('Could not load the photo.'))
      setProcessing(false)
    }
  }

  const openCamera = async () => {
    setCameraError('')
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(t('Camera is not available. Use Pick Gallery instead.'))
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      streamRef.current = stream
      setCameraOpen(true)
      // attach stream after render
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play().catch(() => {})
        }
      }, 50)
    } catch (e: any) {
      setCameraError(e?.message || t('Could not open the camera.'))
    }
  }

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop())
      streamRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
    setCameraOpen(false)
    setCameraError('')
  }

  const capturePhoto = async () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    const w = video.videoWidth || 640
    const h = video.videoHeight || 480
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, 0, 0, w, h)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9)
    closeCamera()
    // feed into onPick via a synthetic file
    try {
      const res = await fetch(dataUrl)
      const blob = await res.blob()
      const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' })
      await onPick(file)
    } catch (e: any) {
      setError(e?.message || t('Could not capture the photo.'))
    }
  }

  const finalPhoto = cleaned || original

  const goNext = async () => {
    if (!finalPhoto) {
      setError(t('Add a photo first.'))
      return
    }
    const photo = await compressPhoto(finalPhoto)
    setDraft({ photo })
    navigate('/speak')
  }

  const statusText = processing
    ? t('Cleaning the photo…')
    : cleaned && !note
      ? t('Lighting & background enhanced')
      : original
        ? t('Photo ready')
        : t('Take a photo or pick one from your gallery')

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between">
      <div>
        <header className="sticky top-0 z-20 bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('/home')}
              aria-label={t('Back to Home')}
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
          <span className="font-label text-label-lg text-light-on-surface text-center">{t('Step 1 of 5 • SNAP')}</span>
          <div className="grid grid-cols-5 gap-gutter-xs" aria-label={t("Step progress")}>
            <div className="h-1.5 rounded-full bg-light-primary" />
            <div className="h-1.5 rounded-full bg-light-surface-container-highest" />
            <div className="h-1.5 rounded-full bg-light-surface-container-highest" />
            <div className="h-1.5 rounded-full bg-light-surface-container-highest" />
            <div className="h-1.5 rounded-full bg-light-surface-container-highest" />
          </div>
        </header>

        <main className="px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
              {t('Take Product Photo')}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t('Cluttered background removed automatically for eSARAS & Indiahandmade standards.')}
            </p>
          </div>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl p-gutter-md shadow-[0_8px_24px_-6px_rgba(0,84,84,0.08)] flex flex-col gap-gutter-md">
            <div className="grid grid-cols-2 gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <div className="relative rounded-lg overflow-hidden border border-light-outline-variant/50 bg-light-surface-container-low h-40 flex items-center justify-center">
                  {original ? (
                    <img src={original} alt="{t('Original')} photo" className="w-full h-full object-cover" />
                  ) : (
                    <span className="material-symbols-outlined text-4xl text-light-outline" aria-hidden="true">add_a_photo</span>
                  )}
                  <span className="absolute top-2 left-2 px-gutter-sm py-gutter-xs rounded-full bg-light-inverse-surface/85 backdrop-blur-sm text-light-inverse-on-surface font-label text-label-sm">{t('Original')}</span>
                </div>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <div className={`relative rounded-lg overflow-hidden h-40 flex items-center justify-center ${background === 'transparent' ? 'bg-light-surface-container-highest' : 'bg-light-surface-container-low'} ${cleaned ? 'border-2 border-light-primary shadow-sm' : 'border border-dashed border-light-outline-variant'}`}>
                  {cleaned && !processing ? (
                    <img src={cleaned} alt="AI cleaned studio photo" className="w-full h-full object-cover" />
                  ) : (
                    <span className="material-symbols-outlined text-4xl text-light-outline" aria-hidden="true">
                      {processing ? 'hourglass_top' : 'auto_fix_high'}
                    </span>
                  )}
                  <span className="absolute top-2 left-2 px-gutter-sm py-gutter-xs rounded-full bg-success text-on-success font-label text-label-sm shadow-sm">{t('Studio AI')}</span>
                </div>
              </div>
            </div>

            {(studioPhoto || transparentPhoto || aiPhoto) && !note && (
              <div className="flex flex-wrap gap-gutter-xs" role="group" aria-label={t('Background')}>
                {(['studio', 'ai', 'transparent'] as BackgroundMode[]).map((mode) => {
                  const label = mode === 'studio' ? t('Studio') : mode === 'ai' ? t('AI Background') : t('Transparent')
                  const active = background === mode
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => selectBackground(mode)}
                      disabled={processing}
                      aria-pressed={active}
                      className={`min-h-[36px] px-gutter-md rounded-full font-label text-label-sm inline-flex items-center gap-gutter-xs disabled:opacity-50 ${active ? 'bg-light-primary text-light-on-primary border border-light-primary' : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'}`}
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        {mode === 'ai' ? 'auto_awesome' : mode === 'transparent' ? 'check_box' : 'photo_camera'}
                      </span>
                      <span>{label}</span>
                    </button>
                  )
                })}
              </div>
            )}

            <div className="flex items-center justify-between gap-gutter-sm bg-success-container/50 border border-success/20 rounded-lg p-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-success text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">auto_fix_high</span>
                <span className="font-label text-label-md text-light-on-surface">{statusText}</span>
              </div>
            </div>

            {error && <p className="font-label text-label-md text-light-error">{error}</p>}
            {note && !error && <p className="font-label text-label-sm text-light-secondary">{note}</p>}
            {note && original && sourcePhoto && !processing && (
              <button
                type="button"
                onClick={() => {
                  if (sourcePhoto && original) void runDefaultCleanup(sourcePhoto, original)
                }}
                className="self-start min-h-[44px] px-gutter-lg rounded-full bg-light-surface-container-lowest border border-light-primary text-light-primary font-label text-label-md inline-flex items-center gap-gutter-xs"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">refresh</span>
                <span>{t('Try again')}</span>
              </button>
            )}
          </section>

          <section className="grid grid-cols-2 gap-gutter-md">
            <button type="button" onClick={openCamera} disabled={processing} className="min-h-[52px] px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface font-label text-label-md inline-flex items-center justify-center gap-gutter-sm disabled:opacity-50">
              <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">photo_camera</span>
              <span className="font-label text-label-md">{original ? t('Retake Photo') : t('Take Photo')}</span>
            </button>
            <button type="button" onClick={() => galleryRef.current?.click()} disabled={processing} className="min-h-[52px] px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface font-label text-label-md inline-flex items-center justify-center gap-gutter-sm disabled:opacity-50">
              <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">photo_library</span>
              <span className="font-label text-label-md">{t('Pick Gallery')}</span>
            </button>
          </section>

          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => { onPick(e.target.files?.[0]); e.target.value = '' }}
          />
          <input
            ref={galleryRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => { onPick(e.target.files?.[0]); e.target.value = '' }}
          />

          {cameraOpen && (
            <div className="fixed inset-0 z-50 bg-black/80 flex flex-col items-center justify-center gap-gutter-md p-gutter-md">
              <p className="px-gutter-md py-gutter-sm rounded-xl bg-light-primary/90 text-light-on-primary font-label text-label-md text-center max-w-[320px]">
                {t('Place your craft in the center with good light')}
              </p>
              <video ref={videoRef} autoPlay playsInline muted className="w-full max-w-[390px] rounded-lg bg-black" />
              <canvas ref={canvasRef} className="hidden" />
              {cameraError && <p className="font-label text-label-md text-light-error">{cameraError}</p>}
              <div className="flex gap-gutter-md">
                <button type="button" onClick={capturePhoto} className="min-h-[52px] px-gutter-xl rounded-full bg-light-primary text-light-on-primary font-label text-label-lg">{t('Capture')}</button>
                <button type="button" onClick={closeCamera} className="min-h-[52px] px-gutter-xl rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg">{t('Cancel')}</button>
              </div>
            </div>
          )}
        </main>
      </div>

      <footer className="sticky bottom-0 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant/50 px-page-margin py-gutter-md">
        <button
          type="button"
          onClick={goNext}
          disabled={processing || !finalPhoto}
          className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)] inline-flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container disabled:opacity-50"
        >
          <span className="font-label text-label-lg">{t('Next: Describe by Voice')}</span>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_forward</span>
        </button>
      </footer>
    </div>
  )
}
