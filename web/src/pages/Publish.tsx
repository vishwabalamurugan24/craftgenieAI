import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearDraft, compressPhoto, getDraft } from '../lib/draft'
import { formatRupees } from '../lib/cart'
import { useT } from '../lib/i18n'
import { speakText } from '../lib/language'
import { ApiError, createListing, updateListing } from '../lib/api'
import BrandLogo from '../components/BrandLogo'

export default function Publish() {
  const navigate = useNavigate()
  const t = useT()
  const speakHelp = () =>
    speakText(t('Your craft is listed. Tap Copy to copy the photo text for eSARAS and Indiahandmade. Tap Share to send it on WhatsApp. Then tap Publish Listing Now to see your listings.'))
  const draft = getDraft()
  const [copied, setCopied] = useState(false)
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const listingId = draft.listingId
  const title = draft.title || t('Your Craft')
  const description = draft.cleanedDescription || ''
  const price = Number(draft.price) || 0
  const chosen = (draft.options || [])[typeof draft.selectedIndex === 'number' ? draft.selectedIndex : 0]
  const language = draft.language || 'en'
  const titleLocal = chosen?.title_local || (language === 'en' ? title : '')
  const descriptionLocal = draft.description_local || chosen?.text || description

  const publishNow = async () => {
    setError('')
    const photo = draft.photo || ''
    if (!photo) {
      setError(t('No photo found. Go back and take a photo first.'))
      return
    }
    if (!description) {
      setError(t('No description found. Go back and review first.'))
      return
    }
    if (!(price > 0)) {
      setError(t('No price found. Go back and set a price.'))
      return
    }
    setSaving(true)
    try {
      let imageBase64 = photo
      if (photo && !photo.startsWith('data:')) {
        // Restored listing: photo is a URL; fetch and convert to base64.
        const res = await fetch(photo)
        const blob = await res.blob()
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result))
          reader.onerror = () => reject(new Error('Could not read the photo.'))
          reader.readAsDataURL(blob)
        })
        imageBase64 = await compressPhoto(dataUrl)
      }
      if (listingId) {
        await updateListing(listingId, {
          title,
          title_local: titleLocal,
          language,
          description_en: description,
          description_hi: chosen?.hi || '',
          description_local: descriptionLocal,
          price,
          image_base64: imageBase64.startsWith('data:') ? imageBase64 : undefined,
          tags: chosen?.tags || [],
          status: 'active',
        })
      } else {
        await createListing({
          title,
          title_local: titleLocal,
          language,
          description_en: description,
          description_hi: chosen?.hi || '',
          description_local: descriptionLocal,
          price,
          image_base64: imageBase64,
          tags: chosen?.tags || [],
          status: 'active',
        })
      }
      clearDraft()
      navigate('/my-products')
    } catch (e: any) {
      setError(e instanceof ApiError ? e.message : e?.message || t('Could not publish the listing.'))
    } finally {
      setSaving(false)
    }
  }
  const shareText = [
    title,
    price > 0 ? `Price: ${formatRupees(price)}` : '',
    description,
    t('Listed on CraftGenie'),
  ]
    .filter(Boolean)
    .join('\n')

  const copyDetails = async () => {
    setNotice('')
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText)
      } else {
        const ta = document.createElement('textarea')
        ta.value = shareText
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setNotice(t('Could not copy. Please select the text and copy it by hand.'))
    }
  }

  const shareWhatsApp = async () => {
    setNotice('')
    try {
      if (navigator.share) {
        await navigator.share({ title, text: shareText })
        return
      }
    } catch (e: any) {
      if (e?.name === 'AbortError') return
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener')
  }

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between">
      <div>
        <header className="sticky top-0 z-20 bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('/review')}
              aria-label={t('Back to Review')}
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
          <span className="font-label text-label-lg text-light-on-surface text-center">{t('Step 5 of 5 • PUBLISH')}</span>
          <div className="grid grid-cols-5 gap-gutter-xs" aria-label={t("Step progress")}>
            <div className="h-1.5 rounded-full bg-light-primary" />
            <div className="h-1.5 rounded-full bg-light-primary" />
            <div className="h-1.5 rounded-full bg-light-primary" />
            <div className="h-1.5 rounded-full bg-light-primary" />
            <div className="h-1.5 rounded-full bg-light-primary" />
          </div>
        </header>

        <main className="px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
              {t('Ready to Publish!')}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t('Check your final product card before sharing to eSARAS, Indiahandmade, and WhatsApp.')}
            </p>
          </div>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl shadow-[0_8px_24px_-6px_rgba(0,84,84,0.1)] overflow-hidden flex flex-col">
            {draft.photo ? (
              <img src={draft.photo} alt={title} className="w-full h-44 object-cover bg-light-surface-container-low" />
            ) : (
              <div className="w-full h-44 bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant">
                <span className="material-symbols-outlined text-4xl" aria-hidden="true">image</span>
              </div>
            )}
            <div className="p-gutter-lg flex flex-col gap-gutter-sm">
              <div className="flex items-start justify-between gap-gutter-sm">
                <h2 className="font-title text-title-lg text-light-on-surface">{title}</h2>
                <span className="font-title text-title-lg text-light-primary tabular-nums shrink-0">
                  {price > 0 ? formatRupees(price) : '—'}
                </span>
              </div>
              {description && (
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{description}</p>
              )}
            </div>
          </article>

          <section className="bg-light-surface-container-low border border-light-outline-variant/50 rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface">{t('Where to Share')}</h2>
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-lg p-gutter-md shadow-sm gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span className="material-symbols-outlined text-light-tertiary text-[22px]" aria-hidden="true">verified</span>
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-light-on-surface">{t('eSARAS & Indiahandmade')}</p>
                    <p className="font-body text-body-md text-light-on-surface-variant">{t('Copy photo & text in 1 tap')}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={copyDetails}
                  className="min-h-[36px] px-gutter-md rounded-full bg-light-primary/10 text-light-primary font-label text-label-md shrink-0"
                >
                  {copied ? t('Copied!') : t('Copy')}
                </button>
              </div>

              <div className="flex items-center justify-between bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-lg p-gutter-md shadow-sm gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span className="material-symbols-outlined text-success text-[22px]" aria-hidden="true">share</span>
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-light-on-surface">{t('WhatsApp Catalog')}</p>
                    <p className="font-body text-body-md text-light-on-surface-variant">{t('Send directly to buyers & SHG')}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={shareWhatsApp}
                  className="min-h-[36px] px-gutter-md rounded-full bg-success-container text-on-success-container font-label text-label-md shrink-0"
                >
                  {t('Share')}
                </button>
              </div>
            </div>
            {notice && <p className="font-label text-label-sm text-light-secondary">{notice}</p>}
          </section>
        </main>
      </div>

      {error && <p className="px-page-margin font-label text-label-md text-light-error">{error}</p>}
      <footer className="sticky bottom-0 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant/50 px-page-margin py-gutter-md">
        <button
          type="button"
          onClick={publishNow}
          disabled={saving}
          className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)] inline-flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">publish</span>
          <span className="font-label text-label-lg">{saving ? t('Publishing…') : t('Publish Listing Now')}</span>
        </button>
      </footer>
    </div>
  )
}
