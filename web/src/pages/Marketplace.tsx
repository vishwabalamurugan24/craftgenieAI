import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getListings, type Listing, askGuide, toGuideProduct } from '../lib/api'
import { formatRupees, useCart } from '../lib/cart'
import { useT, useLang } from '../lib/i18n'
import { getLangNative } from '../lib/language'
import { speakText } from '../lib/language'
import { getRole } from '../lib/role'

import BottomNav from '../components/BottomNav.tsx'

export default function Marketplace() {
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [aiQuery, setAiQuery] = useState('')
  const [aiAnswer, setAiAnswer] = useState('')
  const [aiBusy, setAiBusy] = useState(false)
  const { lang } = useLang()
  const cart = useCart()
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0)
  const t = useT()

  useEffect(() => {
    if (getRole() === 'buyer') {
      const q = t('What product are you looking for?')
      setAiAnswer(q)
      speakText(q)
    }
  }, [t])

  const askProduct = async () => {
    const q = aiQuery.trim()
    if (!q || aiBusy) return
    setAiBusy(true)
    try {
      const match = listings.find((p) => (p.title || '').toLowerCase().includes(q.toLowerCase()))
      const product = match ? toGuideProduct(match) : undefined
      const res = await askGuide(q, '/marketplace', lang, 'buyer', product)
      setAiAnswer(res.answer)
      speakText(res.answer)
    } catch (e: any) {
      setAiAnswer(e?.message || 'Could not answer.')
    } finally {
      setAiBusy(false)
    }
  }

  useEffect(() => {
    let active = true
    getListings()
      .then((list) => {
        if (active) setListings(list)
      })
      .catch((e) => {
        if (active) setError(e.message || t('Could not load the store.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return listings
    return listings.filter((p) =>
      `${p.title || ''} ${(p.tags || []).join(' ')} ${p.description_en || ''}`.toLowerCase().includes(q),
    )
  }, [listings, query])

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col">
      <header className="sticky top-0 z-20 bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex items-center justify-between">
        <div className="flex items-center gap-gutter-sm">
          <img src="/logo-mark.png" alt="CraftGenie logo" className="w-10 h-10 rounded-md object-contain bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm p-0.5 shrink-0" />
          <span className="font-title text-title-lg text-light-on-surface tracking-tight">CraftGenie</span>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <Link to="/" className="min-h-[36px] px-gutter-md rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface font-label text-label-md inline-flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">translate</span>
            <span>{getLangNative()}</span>
          </Link>
          <Link to="/cart" aria-label={t("Shopping cart")} className="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface inline-flex items-center justify-center relative">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">shopping_bag</span>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm inline-flex items-center justify-center tabular-nums shadow-sm">{cartCount}</span>
            )}
          </Link>
        </div>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg pb-24 flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">{t('Artisan Marketplace')}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">{t('Direct from verified rural weavers & craft guilds.')}</p>
        </div>

        <div className="relative flex items-center">
          <span className="material-symbols-outlined absolute left-4 text-light-primary text-[20px]" aria-hidden="true">search</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Search pottery, handloom, brass...')}
            aria-label={t('Search marketplace')}
            className="w-full min-h-[48px] pl-11 pr-gutter-lg rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-[0_4px_14px_-4px_rgba(0,0,0,0.05)] text-light-on-surface font-body text-body-md placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>

        <div className="flex items-center gap-gutter-sm overflow-x-auto pb-gutter-xs">
          <button type="button" className="min-h-10 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-md shadow-sm shrink-0">{t('All Crafts')}</button>
          <button type="button" className="min-h-10 px-gutter-lg rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-on-surface font-label text-label-md shrink-0">{t('Handloom')}</button>
          <button type="button" className="min-h-10 px-gutter-lg rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-on-surface font-label text-label-md shrink-0">{t('Pottery')}</button>
          <button type="button" className="min-h-10 px-gutter-lg rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-on-surface font-label text-label-md shrink-0">{t('Brassware')}</button>
          <button type="button" className="min-h-10 px-gutter-lg rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-on-surface font-label text-label-md shrink-0">{t('Bamboo')}</button>
        </div>

        {getRole() === 'buyer' && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-lg p-gutter-md shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-light-primary text-[20px]" aria-hidden="true">smart_toy</span>
              <span className="font-title text-title-md text-light-on-surface">{t('AI Product Help')}</span>
            </div>
            {aiAnswer && <p className="font-body text-body-md text-light-on-surface-variant">{aiAnswer}</p>}
            <div className="flex items-center gap-gutter-sm">
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && askProduct()}
                placeholder={t('What product are you looking for?')}
                className="flex-1 min-h-[40px] px-gutter-md rounded-full bg-light-surface border border-light-outline-variant/60 text-light-on-surface font-body text-body-md"
              />
              <button
                type="button"
                onClick={askProduct}
                disabled={aiBusy}
                className="min-h-[40px] px-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-md disabled:opacity-50"
              >
                {aiBusy ? t('Thinking…') : t('Ask')}
              </button>
            </div>
          </section>
        )}

        {error && <p className="font-label text-label-md text-light-error">{error}</p>}

        {loading ? (
          <p className="font-body text-body-md text-light-on-surface-variant py-gutter-xl text-center">{t('Loading products…')}</p>
        ) : filtered.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant py-gutter-xl text-center">
            {listings.length === 0 ? t('No products listed yet.') : t('No products match your search.')}
          </p>
        ) : (
          <section className="grid grid-cols-2 gap-gutter-md items-stretch">
            {filtered.map((p, idx) => (
              <Link
                key={p.id}
                to={`/product/${p.id}`}
                className="h-full bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-lg shadow-[0_6px_20px_-6px_rgba(0,0,0,0.07)] overflow-hidden flex flex-col"
              >
                <img
                  src={p.image_url || `/mockup/marketplace/image_${(idx % 4) + 1}.png`}
                  alt={p.title}
                  className="w-full h-36 object-cover"
                />
                <div className="p-gutter-md flex-1 flex flex-col justify-between gap-gutter-sm">
                  <div>
                    <h2 className="font-title text-title-md text-light-on-surface">{p.title}</h2>
                    <p className="font-label text-label-sm text-light-on-surface-variant">{p.location || p.artisan_name || p.artisan || ''}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-light-primary tabular-nums">{formatRupees(Number(p.price) || 0)}</span>
                    <span className="w-7 h-7 rounded-full bg-light-primary/10 text-light-primary inline-flex items-center justify-center">
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </section>
        )}
      </main>

      <BottomNav active="market" />
    </div>
  )
}

