import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { deleteListing, getDrafts, getListing, getListings, type Listing } from '../lib/api'
import { formatRupees } from '../lib/cart'
import { setDraft } from '../lib/draft'
import { useT } from '../lib/i18n'
import { getLangNative } from '../lib/language'

type Filter = 'all' | 'published' | 'draft'

import BottomNav from '../components/BottomNav.tsx'
import { getRole } from '../lib/role'

export default function MyProducts() {
  const navigate = useNavigate()
  const role = getRole()
  useEffect(() => { if (role === 'buyer') navigate('/marketplace', { replace: true }) }, [role, navigate])
  const t = useT()
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [busyId, setBusyId] = useState<string | null>(null)

  const restoreListing = async (item: Listing, dest = '/review') => {
    setBusyId(item.id)
    try {
      const full = await getListing(item.id)
      const l = full || item
      setDraft({
        listingId: l.id,
        photo: l.image_url || '',
        cleanedDescription: l.description_en || '',
        price: Number(l.price) || 0,
        title: l.title || '',
        options: [
          {
            style: 'restored',
            en: l.description_en || '',
            hi: l.description_hi || '',
            tags: l.tags || [],
          },
        ],
        selectedIndex: 0,
      })
      navigate(dest)
    } catch (e: any) {
      setError(e?.message || t('Could not load the listing.'))
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('Delete this draft?'))) return
    setBusyId(id)
    try {
      await deleteListing(id)
      setListings((prev) => prev.filter((l) => l.id !== id))
    } catch (e: any) {
      setError(e?.message || t('Could not delete the listing.'))
    } finally {
      setBusyId(null)
    }
  }

  useEffect(() => {
    let active = true
    Promise.all([getListings(), getDrafts()])
      .then(([activeList, drafts]) => {
        if (!active) return
        setListings([...activeList, ...drafts])
      })
      .catch((e) => {
        if (active) setError(e?.message || t('Could not load listings.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const publishedCount = listings.filter((l) => l.status !== 'draft').length
  const draftCount = listings.filter((l) => l.status === 'draft').length

  const filtered = useMemo(() => {
    if (filter === 'published') return listings.filter((l) => l.status !== 'draft')
    if (filter === 'draft') return listings.filter((l) => l.status === 'draft')
    return listings
  }, [listings, filter])

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col">
      <header className="sticky top-0 z-20 bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex items-center justify-between">
        <div className="flex items-center gap-gutter-sm">
          <img src="/logo-mark.png" alt="CraftGenie logo" className="w-10 h-10 rounded-lg object-contain bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm p-0.5 shrink-0" />
          <span className="font-title text-title-lg text-light-on-surface tracking-tight">CraftGenie</span>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <Link to="/" className="min-h-[36px] px-gutter-md rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface font-label text-label-md inline-flex items-center gap-gutter-xs hover:bg-light-surface-container-low transition-colors">
            <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">translate</span>
            <span>{getLangNative()}</span>
          </Link>
          <Link to="/cart" aria-label={t("Shopping cart")} className="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface inline-flex items-center justify-center relative hover:bg-light-surface-container-low transition-colors">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">shopping_bag</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg pb-24 flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between">
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface tracking-tight">{t('My Products')}</h1>
          <Link to="/snap" className="min-h-[40px] px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center gap-gutter-xs shadow-[0_4px_12px_-2px_rgba(0,84,84,0.3)] hover:bg-light-primary-container transition-colors">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span>{t('New')}</span>
          </Link>
        </div>

        <div className="flex items-center gap-gutter-sm overflow-x-auto pb-gutter-xs">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`min-h-[40px] px-gutter-lg rounded-full font-label text-label-md shrink-0 ${filter === 'all' ? 'bg-light-primary text-light-on-primary shadow-[0_4px_12px_-2px_rgba(0,84,84,0.3)]' : 'bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface hover:bg-light-surface-container-low'}`}
          >
            {t('All')} ({listings.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('published')}
            className={`min-h-[40px] px-gutter-lg rounded-full font-label text-label-md shrink-0 ${filter === 'published' ? 'bg-light-primary text-light-on-primary shadow-[0_4px_12px_-2px_rgba(0,84,84,0.3)]' : 'bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface hover:bg-light-surface-container-low'}`}
          >
            {t('Published')} ({publishedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('draft')}
            className={`min-h-[40px] px-gutter-lg rounded-full font-label text-label-md shrink-0 ${filter === 'draft' ? 'bg-light-primary text-light-on-primary shadow-[0_4px_12px_-2px_rgba(0,84,84,0.3)]' : 'bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface hover:bg-light-surface-container-low'}`}
          >
            {t('Drafts')} ({draftCount})
          </button>
        </div>

        {error && <p className="font-label text-label-md text-light-error">{error}</p>}

        {loading ? (
          <p className="font-body text-body-md text-light-on-surface-variant">{t('Loading…')}</p>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-gutter-md py-gutter-2xl text-center">
            <span className="material-symbols-outlined text-[48px] text-light-outline">inventory_2</span>
            <p className="font-headline text-headline-md text-light-on-surface">{t('No listings yet')}</p>
            <p className="font-body text-body-md text-light-on-surface-variant">{t('Tap New to add your first craft.')}</p>
            <Link to="/snap" className="min-h-[48px] px-gutter-xl rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-[0_4px_12px_-2px_rgba(0,84,84,0.3)]">{t('New Product')}</Link>
          </div>
        ) : (
          <section className="flex flex-col gap-gutter-md">
            {filtered.map((item, idx) => {
              const isDraft = item.status === 'draft'
              return (
                <article key={item.id} onClick={() => navigate(`/product/${item.id}`)} className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-lg p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex flex-col gap-gutter-md cursor-pointer hover:border-light-primary/40 transition-colors">
                  <div className="flex items-center gap-gutter-md">
                    <img
                      src={item.image_url || `/mockup/my_products/image_${(idx % 3) + 1}.png`}
                      alt={item.title}
                      className="w-20 h-20 rounded-lg object-cover border border-light-outline-variant/40 shrink-0"
                    />
                    <div className="flex-1 flex flex-col gap-gutter-xs min-w-0">
                      <div className="flex items-center justify-between gap-gutter-xs">
                        <h2 className="font-title text-title-md text-light-on-surface truncate">{item.title}</h2>
                        <span className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full shrink-0 ${isDraft ? 'bg-warning-container text-on-warning-container' : 'bg-success-container text-on-success-container'}`}>
                          {isDraft ? t('Draft') : t('Published')}
                        </span>
                      </div>
                      <p className="font-title text-title-md text-light-primary tabular-nums">{formatRupees(Number(item.price) || 0)}</p>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {isDraft ? t('Saved draft') : t('Shared listing')}
                      </p>
                    </div>
                  </div>
                  <footer onClick={(e) => e.stopPropagation()} className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/40">
                    {isDraft ? (
                      <>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => restoreListing(item)}
                          className="min-h-[40px] rounded-full bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-xs shadow-sm hover:bg-light-primary-container transition-colors disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">play_arrow</span>
                          <span>{t('Resume')}</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleDelete(item.id)}
                          className="min-h-[40px] rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md inline-flex items-center justify-center gap-gutter-xs hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                          <span>{t('Delete')}</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => restoreListing(item)}
                          className="min-h-[40px] rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-md inline-flex items-center justify-center gap-gutter-xs hover:bg-light-surface-container transition-colors disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>
                          <span>{t('Edit')}</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => restoreListing(item, '/publish')}
                          className="min-h-[40px] rounded-full bg-light-primary/10 text-light-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-xs hover:bg-light-primary/15 transition-colors disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">share</span>
                          <span>{t('Re-share')}</span>
                        </button>
                      </>
                    )}
                  </footer>
                </article>
              )
            })}
          </section>
        )}
      </main>

      <BottomNav active="listings" />
    </div>
  )
}

