import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { suggestPrice } from '../lib/api'
import { setDraft } from '../lib/draft'
import { useT } from '../lib/i18n'
import { speakText } from '../lib/language'
import BrandLogo from '../components/BrandLogo'

type Suggestion = { min: number; max: number; floor: number }

function inr(n: number) {
  return Number(n).toLocaleString('en-IN')
}

export default function Price() {
  const navigate = useNavigate()
  const t = useT()
  const speakHelp = () =>
    speakText(t('Type the money you spent on materials and the hours you worked. We show a fair price range. Move the slider to choose your selling price. Do not go below your cost floor. Then tap Next to review your listing.'))
  const [cost, setCost] = useState('180')
  const [hours, setHours] = useState('6')
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [price, setPrice] = useState<number | null>(null)
  const [showCustom, setShowCustom] = useState(false)
  const [customPrice, setCustomPrice] = useState('')

  useEffect(() => {
    const c = Number(cost)
    const h = Number(hours)
    if (cost.trim() === '' || hours.trim() === '' || !Number.isFinite(c) || !Number.isFinite(h) || c < 0 || h < 0) {
      setSuggestion(null)
      setPrice(null)
      setError('')
      return
    }
    setError('')
    const timer = window.setTimeout(async () => {
      setLoading(true)
      try {
        const res = await suggestPrice(c, h)
        if (typeof res.min !== 'number' || typeof res.max !== 'number') {
          throw new Error(t('Unexpected reply from the price service.'))
        }
        const s = { min: res.min, max: res.max, floor: Number(res.floor) || 0 }
        setSuggestion(s)
        setPrice(Math.round((s.min + s.max) / 2))
        setCustomPrice('')
        setShowCustom(false)
      } catch (e: any) {
        setError(e?.message || t('Could not get a price suggestion.'))
      } finally {
        setLoading(false)
      }
    }, 400)
    return () => window.clearTimeout(timer)
  }, [cost, hours])

  const sliderMin = suggestion ? Math.round(suggestion.floor) : 0
  const sliderMax = suggestion ? Math.max(Math.ceil(suggestion.max / 10) * 10, sliderMin + 1) : 100
  const sellingPrice = price ?? 0
  const belowFloor = !!suggestion && sellingPrice > 0 && sellingPrice < suggestion.floor

  const onSlider = (v: number) => {
    setPrice(v)
    setShowCustom(false)
    setCustomPrice('')
  }

  const onCustom = (v: string) => {
    setCustomPrice(v)
    const n = parseInt(v, 10)
    if (Number.isFinite(n) && n > 0) setPrice(n)
  }

  const goNext = () => {
    setError('')
    if (loading) return
    if (!suggestion || !price || price <= 0) {
      setError(t('Enter your material cost and work hours first.'))
      return
    }
    setDraft({ price })
    navigate('/review')
  }

  const rangeText = loading
    ? t('Checking…')
    : suggestion
      ? `₹${inr(suggestion.min)} – ₹${inr(suggestion.max)}`
      : '₹— – ₹—'

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between">
      <div>
        <header className="sticky top-0 z-20 bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('/speak')}
              aria-label={t('Back to Speak')}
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
          <span className="font-label text-label-lg text-light-on-surface text-center">{t('Step 3 of 5 • PRICE')}</span>
          <div className="grid grid-cols-5 gap-gutter-xs" aria-label={t("Step progress")}>
            <div className="h-1.5 rounded-full bg-light-primary" />
            <div className="h-1.5 rounded-full bg-light-primary" />
            <div className="h-1.5 rounded-full bg-light-primary" />
            <div className="h-1.5 rounded-full bg-light-surface-container-highest" />
            <div className="h-1.5 rounded-full bg-light-surface-container-highest" />
          </div>
        </header>

        <main className="px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
              {t('Set a Fair Price')}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t('Share your material cost and work hours. Genie compares similar crafts on eSARAS.')}
            </p>
          </div>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] grid grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">{t('Materials (₹)')}</span>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="min-h-[48px] px-gutter-md rounded-lg bg-light-surface-container-low border border-light-outline-variant font-mono text-title-md text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">{t('Work Hours')}</span>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="min-h-[48px] px-gutter-md rounded-lg bg-light-surface-container-low border border-light-outline-variant font-mono text-title-md text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary"
              />
            </label>
          </section>

          <section className="bg-gradient-to-br from-light-surface-container-lowest to-light-secondary-container/15 border-2 border-light-secondary rounded-xl p-gutter-lg shadow-[0_8px_24px_-6px_rgba(144,77,0,0.16)] flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-secondary">{t('Suggested Fair Range')}</span>
              <span className="font-label text-label-sm bg-success-container text-on-success-container px-gutter-sm py-gutter-xs rounded-full">{t('eSARAS Match')}</span>
            </div>
            <div className="flex items-baseline gap-gutter-sm">
              <span className="font-display text-display-lg-mobile text-light-on-surface tabular-nums">
                {rangeText}
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {suggestion
                ? `Covers ₹${inr(Number(cost))} materials, ${hours} hrs artisan labor, and fair profit margin. Cost floor: ₹${inr(suggestion.floor)}.`
                : t('Enter your material cost and work hours to see a fair range.')}
            </p>
          </section>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface">{t('Your Selling Price')}</span>
              <span className="font-headline text-headline-md text-light-primary tabular-nums">
                ₹{inr(sellingPrice)}
              </span>
            </div>
            <input
              type="range"
              min={sliderMin}
              max={sliderMax}
              step={1}
              value={Math.min(Math.max(sellingPrice, sliderMin), sliderMax)}
              disabled={!suggestion || loading}
              onChange={(e) => onSlider(Number(e.target.value))}
              aria-label={t("Adjust selling price")}
              className="w-full accent-light-primary disabled:opacity-40"
            />
            <div className="flex justify-between font-mono text-label-sm text-light-on-surface-variant tabular-nums">
              <span>₹{inr(sliderMin)}</span>
              <span>₹{inr(sliderMax)}</span>
            </div>
            {belowFloor && suggestion && (
              <p className="font-label text-label-sm text-light-secondary">
                This is below your cost floor of ₹{inr(suggestion.floor)}. You would lose money.
              </p>
            )}
            {!showCustom ? (
              <button
                type="button"
                onClick={() => {
                  setShowCustom(true)
                  setCustomPrice(String(sellingPrice || ''))
                }}
                className="self-start font-label text-label-md text-light-primary underline underline-offset-2"
              >
                {t('Enter my own price')}
              </button>
            ) : (
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">{t('Type your price (₹)')}</span>
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={customPrice}
                  onChange={(e) => onCustom(e.target.value)}
                  className="min-h-[48px] px-gutter-md rounded-lg bg-light-surface-container-low border border-light-primary font-mono text-title-md text-light-on-surface tabular-nums focus:outline-none"
                />
              </label>
            )}
            {error && <p className="font-label text-label-md text-light-error">{error}</p>}
          </section>
        </main>
      </div>

      <footer className="sticky bottom-0 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant/50 px-page-margin py-gutter-md">
        <button
          type="button"
          onClick={goNext}
          disabled={loading || !suggestion || !price}
          className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)] inline-flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container disabled:opacity-50"
        >
          <span className="font-label text-label-lg">{t('Next: Review Listing')}</span>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_forward</span>
        </button>
      </footer>
    </div>
  )
}
