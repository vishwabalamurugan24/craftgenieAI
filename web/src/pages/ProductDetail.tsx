import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getListing, askGuide, toGuideProduct } from '../lib/api'
import type { Listing } from '../lib/api'
import { addToCart, useCart, formatRupees } from '../lib/cart'
import { useT, useLang } from '../lib/i18n'
import { speakText } from '../lib/language'
import { getRole } from '../lib/role'

import BottomNav from '../components/BottomNav.tsx'
import BrandLogo from '../components/BrandLogo'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const t = useT()
  const navigate = useNavigate()
  const cart = useCart()
  const cartCount = cart.reduce((n, i) => n + i.quantity, 0)
  const [product, setProduct] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)
  const [aiAnswer, setAiAnswer] = useState('')
  const [aiBusy, setAiBusy] = useState(false)
  const [aiQuery, setAiQuery] = useState('')
  const { lang } = useLang()

  useEffect(() => {
    if (!id) { setLoading(false); return }
    let alive = true
    getListing(id)
      .then((p) => {
        if (!alive) return
        setProduct(p)
        if (getRole() === 'buyer' && p) {
          setAiBusy(true)
          askGuide('Explain this product', '/product', lang, 'buyer', toGuideProduct(p))
            .then((r) => { if (alive) { setAiAnswer(r.answer); speakText(r.answer) } })
            .catch((e) => { if (alive) setAiAnswer(e?.message || 'Could not answer.') })
            .finally(() => { if (alive) setAiBusy(false) })
        }
      })
      .catch(() => { if (alive) setProduct(null) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [id, lang])

  const title = product?.title || t('Craft Details')
  const price = Number(product?.price) || 0
  const image = product?.image_url || '/mockup/product_detail/image_1.png'
  // Show the buyer's language when the listing has it, else English (same as the phone app).
  const desc =
    product?.language === lang && product?.description_local
      ? product.description_local
      : lang === 'hi' && product?.description_hi
        ? product.description_hi
        : product?.description_en || ''
  const artisan = product?.artisan_name || product?.artisan || t('Artisan')
  const location = product?.location || ''

  const askProduct = async () => {
    if (!product || aiBusy) return
    const q = aiQuery.trim() || 'Explain this product'
    setAiBusy(true)
    try {
      const res = await askGuide(q, '/product', lang, 'buyer', toGuideProduct(product))
      setAiAnswer(res.answer)
      speakText(res.answer)
    } catch (e: any) {
      setAiAnswer(e?.message || 'Could not answer.')
    } finally {
      setAiBusy(false)
    }
  }

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col">
      <header className="sticky top-0 z-20 bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <Link to="/marketplace" aria-label={t('Back to Marketplace')} className="w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 shadow-sm inline-flex items-center justify-center hover:bg-light-surface-container-low transition-colors">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_back</span>
          </Link>
          <BrandLogo />
          <Link to="/cart" aria-label={t('View Cart')} className="w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 shadow-sm inline-flex items-center justify-center relative hover:bg-light-surface-container-low transition-colors">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">shopping_bag</span>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm inline-flex items-center justify-center tabular-nums shadow-sm">{cartCount}</span>
            )}
          </Link>
        </div>
        <span className="font-title text-title-md text-light-on-surface tracking-tight">{t('Craft Details')}</span>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg pb-24 flex flex-col gap-gutter-lg">
        <div className="rounded-xl overflow-hidden border border-light-outline-variant/50 bg-light-surface-container-lowest shadow-[0_8px_24px_-6px_rgba(0,84,84,0.1)]">
          <img src={image} alt={title} className="w-full h-64 object-cover" />
        </div>

        <section className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm bg-light-surface-container-lowest border border-light-outline-variant/60 px-gutter-sm py-gutter-xs rounded-full text-light-tertiary shadow-sm">{t('Verified Handmade')} • eSARAS</span>
            <span className="font-label text-label-sm bg-success-container text-on-success-container px-gutter-sm py-gutter-xs rounded-full">{t('In Stock')}</span>
          </div>
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface tracking-tight pt-gutter-xs">
            {loading ? t('Loading…') : (product ? title : t('Product not found'))}
          </h1>
          {product && <span className="font-display text-display-lg-mobile text-light-primary tabular-nums">{formatRupees(price)}</span>}
          {desc && (
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty pt-gutter-xs">
              {desc}
            </p>
          )}
        </section>

        <section className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex items-center gap-gutter-md">
          <img src="/mockup/product_detail/image_2.png" alt={artisan} className="w-14 h-14 rounded-full object-cover border-2 border-light-primary/20 shadow-sm shrink-0" />
          <div className="flex-1 flex flex-col gap-gutter-xs">
            <h2 className="font-title text-title-md text-light-on-surface">{t('Crafted by {artisan}').replace('{artisan}', artisan)}</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">{location}</p>
          </div>
        </section>

        {getRole() === 'buyer' && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-light-primary text-[20px]" aria-hidden="true">smart_toy</span>
              <span className="font-title text-title-md text-light-on-surface">{t('AI Product Help')}</span>
            </div>
            {aiBusy && <p className="font-body text-body-md text-light-on-surface-variant">{t('Thinking…')}</p>}
            {aiAnswer && <p className="font-body text-body-md text-light-on-surface-variant">{aiAnswer}</p>}
            <div className="flex items-center gap-gutter-sm">
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && askProduct()}
                placeholder={t('Ask about this product')}
                className="flex-1 min-h-[40px] px-gutter-md rounded-full bg-light-surface border border-light-outline-variant/60 text-light-on-surface font-body text-body-md"
              />
              <button
                type="button"
                onClick={askProduct}
                disabled={aiBusy}
                className="min-h-[40px] px-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-md disabled:opacity-50"
              >
                {t('Ask')}
              </button>
            </div>
          </section>
        )}

        <button
          type="button"
          onClick={() => {
            if (product) {
              addToCart(product)
              navigate('/cart')
            }
          }}
          className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)] hover:bg-light-primary-container transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">add_shopping_cart</span>
          <span>{t('Add to Cart')} • {formatRupees(price)}</span>
        </button>
      </main>

      <BottomNav active="market" />
    </div>
  )
}

