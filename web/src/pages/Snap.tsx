import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cleanImage } from '../lib/api'
import { setDraft } from '../lib/draft'

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read the photo.'))
    reader.readAsDataURL(file)
  })
}

function speakHelp() {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(
    'Take a photo of your craft, or pick one from the gallery. The background is removed for you. Then tap Next to describe it by voice.',
  )
  utter.lang = 'en-IN'
  utter.rate = 0.95
  window.speechSynthesis.speak(utter)
}

export default function Snap() {
  const navigate = useNavigate()
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)
  const [original, setOriginal] = useState('')
  const [cleaned, setCleaned] = useState('')
  const [processing, setProcessing] = useState(false)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const onPick = async (file: File | null | undefined) => {
    if (!file) return
    setError('')
    setNote('')
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }
    setProcessing(true)
    setCleaned('')
    try {
      const dataUrl = await readAsDataUrl(file)
      setOriginal(dataUrl)
      try {
        const res = await cleanImage(dataUrl)
        if (res.cleaned_image) {
          setCleaned(`data:image/png;base64,${res.cleaned_image}`)
        } else {
          setCleaned(dataUrl)
          setNote('Background cleanup did not return a photo. Using the original photo.')
        }
      } catch {
        setCleaned(dataUrl)
        setNote('Background cleanup did not work. Using the original photo.')
      }
    } catch (e: any) {
      setError(e?.message || 'Could not load the photo.')
    } finally {
      setProcessing(false)
    }
  }

  const finalPhoto = cleaned || original

  const goNext = () => {
    if (!finalPhoto) {
      setError('Add a photo first.')
      return
    }
    setDraft({ photo: finalPhoto })
    navigate('/speak')
  }

  const statusText = processing
    ? 'Cleaning the photo…'
    : cleaned && !note
      ? 'Lighting & background enhanced'
      : original
        ? 'Photo ready'
        : 'Take a photo or pick one from your gallery'

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between">
      <div>
        <header className="sticky top-0 z-20 bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('/home')}
              aria-label="Back to Home"
              className="w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 shadow-sm inline-flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_back</span>
            </button>
            <span className="font-label text-label-lg text-light-on-surface">Step 1 of 5 • SNAP</span>
            <button
              type="button"
              onClick={speakHelp}
              className="min-h-[36px] px-gutter-md rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm shadow-sm inline-flex items-center gap-gutter-xs"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">volume_up</span>
              <span className="font-label text-label-sm">Help</span>
            </button>
          </div>
          <div className="grid grid-cols-5 gap-gutter-xs" aria-label="Step progress">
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
              AI Studio Photo Cleanup
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Cluttered background removed automatically for eSARAS &amp; Indiahandmade standards.
            </p>
          </div>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl p-gutter-md shadow-[0_8px_24px_-6px_rgba(0,84,84,0.08)] flex flex-col gap-gutter-md">
            <div className="grid grid-cols-2 gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <div className="relative rounded-lg overflow-hidden border border-light-outline-variant/50 bg-light-surface-container-low h-40 flex items-center justify-center">
                  {original ? (
                    <img src={original} alt="Original photo" className="w-full h-full object-cover" />
                  ) : (
                    <span className="material-symbols-outlined text-4xl text-light-outline" aria-hidden="true">add_a_photo</span>
                  )}
                  <span className="absolute top-2 left-2 px-gutter-sm py-gutter-xs rounded-full bg-light-inverse-surface/85 backdrop-blur-sm text-light-inverse-on-surface font-label text-label-sm">Original</span>
                </div>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <div className={`relative rounded-lg overflow-hidden h-40 flex items-center justify-center bg-light-surface-container-low ${cleaned ? 'border-2 border-light-primary shadow-sm' : 'border border-dashed border-light-outline-variant'}`}>
                  {cleaned && !processing ? (
                    <img src={cleaned} alt="AI cleaned studio photo" className="w-full h-full object-cover" />
                  ) : (
                    <span className="material-symbols-outlined text-4xl text-light-outline" aria-hidden="true">
                      {processing ? 'hourglass_top' : 'auto_fix_high'}
                    </span>
                  )}
                  <span className="absolute top-2 left-2 px-gutter-sm py-gutter-xs rounded-full bg-success text-on-success font-label text-label-sm shadow-sm">Studio AI</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between bg-success-container/50 border border-success/20 rounded-lg p-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-success text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">auto_fix_high</span>
                <span className="font-label text-label-md text-light-on-surface">{statusText}</span>
              </div>
            </div>

            {error && <p className="font-label text-label-md text-light-error">{error}</p>}
            {note && !error && <p className="font-label text-label-sm text-light-secondary">{note}</p>}
          </section>

          <section className="grid grid-cols-2 gap-gutter-md">
            <button type="button" onClick={() => cameraRef.current?.click()} disabled={processing} className="min-h-[52px] px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface font-label text-label-md inline-flex items-center justify-center gap-gutter-sm disabled:opacity-50">
              <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">photo_camera</span>
              <span className="font-label text-label-md">{original ? 'Retake Photo' : 'Take Photo'}</span>
            </button>
            <button type="button" onClick={() => galleryRef.current?.click()} disabled={processing} className="min-h-[52px] px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface font-label text-label-md inline-flex items-center justify-center gap-gutter-sm disabled:opacity-50">
              <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">photo_library</span>
              <span className="font-label text-label-md">Pick Gallery</span>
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
        </main>
      </div>

      <footer className="sticky bottom-0 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant/50 px-page-margin py-gutter-md">
        <button
          type="button"
          onClick={goNext}
          disabled={processing || !finalPhoto}
          className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)] inline-flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container disabled:opacity-50"
        >
          <span className="font-label text-label-lg">Next: Describe by Voice</span>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_forward</span>
        </button>
      </footer>
    </div>
  )
}
