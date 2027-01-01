import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatRupees } from '../lib/cart'
import { getDraft, setDraft, type DescriptionOption } from '../lib/draft'
import { useT } from '../lib/i18n'
import { speakText } from '../lib/language'
import { buildTitle, looksLikeFragment } from '../lib/title'
import BrandLogo from '../components/BrandLogo'

export default function Review() {
  const navigate = useNavigate()
  const t = useT()
  const speakHelp = () =>
    speakText(t('Check your photo and price. Pick the description you like best. Tap Edit text to change the words, or Edit by Voice to record again. Then tap Next to publish your listing.'))
  const initial = getDraft()
  const photo = initial.photo || ''
  const options: DescriptionOption[] = initial.options || []
  const [selectedIndex, setSelectedIndex] = useState(
    typeof initial.selectedIndex === 'number' && initial.selectedIndex < (initial.options || []).length
      ? initial.selectedIndex
      : 0,
  )
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(
    initial.cleanedDescription || (initial.options || [])[0]?.en || '',
  )
  const [error, setError] = useState('')
  const price = Number(initial.price) || 0

  const chosen = options[selectedIndex]
  const shownDescription = text.trim() || chosen?.en || ''
  const savedTitle = (initial.title || '').trim()
  const title = (
    savedTitle && !looksLikeFragment(savedTitle) ? savedTitle : chosen?.title || buildTitle(shownDescription)
  ).trim()

  const selectOption = (index: number) => {
    setSelectedIndex(index)
    setText(options[index]?.en || '')
    setEditing(false)
    setDraft({ selectedIndex: index, cleanedDescription: options[index]?.en || '' })
  }

  const saveText = () => {
    const value = text.trim()
    if (value && options[selectedIndex]) {
      const next = options.map((o, i) => (i === selectedIndex ? { ...o, en: value } : o))
      setDraft({ cleanedDescription: value, options: next, selectedIndex })
    } else {
      setDraft({ cleanedDescription: value })
    }
    setEditing(false)
  }

  const publish = () => {
    setError('')
    const description = shownDescription
    if (!photo) {
      setError(t('No photo found. Go back and take a photo first.'))
      return
    }
    if (!chosen || !description) {
      setError(t('Choose a description first.'))
      return
    }
    if (!(price > 0)) {
      setError(t('No price found. Go back and set a price.'))
      return
    }
    setDraft({
      title,
      title_local: chosen.title_local || '',
      cleanedDescription: description,
      description_local: chosen.text || description,
      selectedIndex,
    })
    navigate('/publish')
  }

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between">
      <div>
        <header className="sticky top-0 z-20 bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('/price')}
              aria-label={t('Back to Price')}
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
          <span className="font-label text-label-lg text-light-on-surface text-center">{t('Step 4 of 5 • REVIEW')}</span>
          <div className="grid grid-cols-5 gap-gutter-xs" aria-label={t("Step progress")}>
            <div className="h-1.5 rounded-full bg-light-primary" />
            <div className="h-1.5 rounded-full bg-light-primary" />
            <div className="h-1.5 rounded-full bg-light-primary" />
            <div className="h-1.5 rounded-full bg-light-primary" />
            <div className="h-1.5 rounded-full bg-light-surface-container-highest" />
          </div>
        </header>

        <main className="px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
          <section
            onClick={() => navigate('/snap')}
            className="flex items-center gap-gutter-md bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl p-gutter-md shadow-[0_6px_20px_-6px_rgba(0,0,0,0.06)] cursor-pointer"
          >
            {photo ? (
              <img src={photo} alt="Your craft" className="w-20 h-20 rounded-lg object-cover border border-light-outline-variant/40 shrink-0 bg-light-surface-container-low" />
            ) : (
              <div className="w-20 h-20 rounded-lg bg-light-surface-container-low border border-light-outline-variant/40 shrink-0 flex items-center justify-center text-light-on-surface-variant">
                <span className="material-symbols-outlined text-3xl" aria-hidden="true">photo_camera</span>
              </div>
            )}
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <span className="self-start font-label text-label-sm bg-success-container text-on-success-container px-gutter-sm py-0.5 rounded-full">
                {photo && price > 0 ? t('Photo & Price Confirmed') : !photo ? t('No photo yet') : t('Price not set')}
              </span>
              <h1 className="font-title text-title-lg text-light-on-surface break-words">
                {title || t('Your Craft')}
              </h1>
              <span className="font-title text-title-md text-light-primary tabular-nums">
                {price > 0 ? formatRupees(price) : t('Not set')}
              </span>
            </div>
          </section>

          <section className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">{t('Pick Best Description')}</h2>
              <button
                type="button"
                onClick={() => navigate('/speak')}
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-primary px-gutter-md py-gutter-xs rounded-full bg-light-primary/10"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">mic</span>
                <span className="font-label text-label-md">{t('Edit by Voice')}</span>
              </button>
            </div>

            {options.length === 0 ? (
              <div className="bg-light-secondary-container/15 border border-light-secondary rounded-xl p-gutter-lg flex flex-col gap-gutter-sm">
                <p className="font-body text-body-md text-light-on-surface">
                  {t('No descriptions yet. Record your voice on the Speak screen first.')}
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/speak')}
                  className="self-start min-h-[44px] px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  {t('Go to Speak')}
                </button>
              </div>
            ) : (
              options.map((d, index) => {
                const selected = index === selectedIndex
                const label = index === 0 ? t('Recommended') : d.style ? d.style.replace(/_/g, ' ') : t('Alternative')
                return (
                  <article
                    key={index}
                    onClick={() => selectOption(index)}
                    className={`rounded-xl p-gutter-lg flex flex-col gap-gutter-sm cursor-pointer ${selected ? 'bg-light-primary/5 border-2 border-light-primary shadow-[0_6px_18px_-4px_rgba(0,84,84,0.14)]' : 'bg-light-surface-container-lowest border border-light-outline-variant/50 shadow-[0_4px_14px_-4px_rgba(0,0,0,0.05)]'}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-label text-label-md capitalize ${selected ? 'text-light-primary' : 'text-light-on-surface-variant'}`}>
                        {t('Option {n}').replace('{n}', String(index + 1))} • {label}
                      </span>
                      <span
                        className={`material-symbols-outlined text-[20px] ${selected ? 'text-light-primary' : 'text-light-on-surface-variant'}`}
                        style={selected ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        aria-hidden="true"
                      >
                        {selected ? 'check_circle' : 'radio_button_unchecked'}
                      </span>
                    </div>
                    {selected && editing ? (
                      <div className="flex flex-col gap-gutter-sm" onClick={(e) => e.stopPropagation()}>
                        <textarea
                          value={text}
                          onChange={(e) => setText(e.target.value)}
                          rows={5}
                          className="w-full rounded-lg bg-light-surface-container-lowest border border-light-primary p-gutter-md font-body text-body-md text-light-on-surface focus:outline-none"
                        />
                        <div className="flex gap-gutter-sm">
                          <button
                            type="button"
                            onClick={saveText}
                            className="min-h-[40px] px-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center gap-gutter-xs"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">save</span>
                            {t('Save')}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setText(d.en || '')
                              setEditing(false)
                            }}
                            className="min-h-[40px] px-gutter-md rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md"
                          >
                            {t('Cancel')}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="font-body text-body-md text-light-on-surface text-pretty">
                          {selected ? shownDescription : d.en}
                        </p>
                        {selected && d.hi && (
                          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                            {t('Hindi')}: {d.hi}
                          </p>
                        )}
                        {selected && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setEditing(true)
                            }}
                            className="self-start inline-flex items-center gap-gutter-xs font-label text-label-md text-light-primary underline underline-offset-2"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">edit</span>
                            {t('Edit text')}
                          </button>
                        )}
                      </>
                    )}
                  </article>
                )
              })
            )}
          </section>

          {error && <p className="font-label text-label-md text-light-error">{error}</p>}
        </main>
      </div>

      <footer className="sticky bottom-0 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant/50 px-page-margin py-gutter-md">
        <button
          type="button"
          onClick={publish}
          disabled={editing || options.length === 0}
          className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)] inline-flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container disabled:opacity-50"
        >
          <span className="font-label text-label-lg">{t('Next: Ready to Publish')}</span>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_forward</span>
        </button>
      </footer>
    </div>
  )
}
