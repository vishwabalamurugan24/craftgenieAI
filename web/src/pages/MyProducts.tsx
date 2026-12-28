import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getDrafts, getListings, type Listing } from '../lib/api'
import { formatRupees } from '../lib/cart'

type Filter = 'all' | 'published' | 'draft'

export default function MyProducts() {
  const navigate = useNavigate()
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  useEffect(() => {
    let active = true
    Promise.all([getListings(), getDrafts()])
      .then(([activeList, drafts]) => {
        if (!active) return
        setListings([...activeList, ...drafts])
      })
      .catch((e) => {
        if (active) setError(e?.message || 'Could not load listings.')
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
            <span>हिन्दी</span>
          </Link>
          <Link to="/cart" aria-label="Shopping cart" className="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface inline-flex items-center justify-center relative hover:bg-light-surface-container-low transition-colors">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">shopping_bag</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg pb-24 flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between">
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface tracking-tight">My Products</h1>
          <Link to="/snap" className="min-h-[40px] px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center gap-gutter-xs shadow-[0_4px_12px_-2px_rgba(0,84,84,0.3)] hover:bg-light-primary-container transition-colors">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span>New</span>
          </Link>
        </div>

        <div className="flex items-center gap-gutter-sm overflow-x-auto pb-gutter-xs">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`min-h-[40px] px-gutter-lg rounded-full font-label text-label-md shrink-0 ${filter === 'all' ? 'bg-light-primary text-light-on-primary shadow-[0_4px_12px_-2px_rgba(0,84,84,0.3)]' : 'bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface hover:bg-light-surface-container-low'}`}
          >
            All ({listings.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('published')}
            className={`min-h-[40px] px-gutter-lg rounded-full font-label text-label-md shrink-0 ${filter === 'published' ? 'bg-light-primary text-light-on-primary shadow-[0_4px_12px_-2px_rgba(0,84,84,0.3)]' : 'bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface hover:bg-light-surface-container-low'}`}
          >
            Published ({publishedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('draft')}
            className={`min-h-[40px] px-gutter-lg rounded-full font-label text-label-md shrink-0 ${filter === 'draft' ? 'bg-light-primary text-light-on-primary shadow-[0_4px_12px_-2px_rgba(0,84,84,0.3)]' : 'bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface hover:bg-light-surface-container-low'}`}
          >
            Drafts ({draftCount})
          </button>
        </div>

        {error && <p className="font-label text-label-md text-light-error">{error}</p>}

        {loading ? (
          <p className="font-body text-body-md text-light-on-surface-variant">Loading…</p>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-gutter-md py-gutter-2xl text-center">
            <span className="material-symbols-outlined text-[48px] text-light-outline">inventory_2</span>
            <p className="font-headline text-headline-md text-light-on-surface">No listings yet</p>
            <p className="font-body text-body-md text-light-on-surface-variant">Tap New to add your first craft.</p>
            <Link to="/snap" className="min-h-[48px] px-gutter-xl rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-[0_4px_12px_-2px_rgba(0,84,84,0.3)]">New Product</Link>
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
                          {isDraft ? 'Draft' : 'Published'}
                        </span>
                      </div>
                      <p className="font-title text-title-md text-light-primary tabular-nums">{formatRupees(Number(item.price) || 0)}</p>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {isDraft ? 'Saved draft' : 'Shared listing'}
                      </p>
                    </div>
                  </div>
                  <footer onClick={(e) => e.stopPropagation()} className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/40">
                    {isDraft ? (
                      <>
                        <Link to="/review" className="min-h-[40px] rounded-full bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-xs shadow-sm hover:bg-light-primary-container transition-colors">
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">play_arrow</span>
                          <span>Resume</span>
                        </Link>
                        <button type="button" className="min-h-[40px] rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md inline-flex items-center justify-center gap-gutter-xs hover:opacity-90 transition-opacity">
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                          <span>Delete</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <Link to="/review" className="min-h-[40px] rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-md inline-flex items-center justify-center gap-gutter-xs hover:bg-light-surface-container transition-colors">
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>
                          <span>Edit</span>
                        </Link>
                        <Link to="/publish" className="min-h-[40px] rounded-full bg-light-primary/10 text-light-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-xs hover:bg-light-primary/15 transition-colors">
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">share</span>
                          <span>Re-share</span>
                        </Link>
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

function BottomNav({ active }: { active: string }) {
  const items = [
    { key: 'home', icon: 'home', label: 'Home', to: '/home' },
    { key: 'listings', icon: 'inventory_2', label: 'Listings', to: '/my-products' },
    { key: 'market', icon: 'storefront', label: 'Market', to: '/marketplace' },
    { key: 'orders', icon: 'local_shipping', label: 'Orders', to: '/orders' },
    { key: 'profile', icon: 'person', label: 'Profile', to: '/profile' },
  ]
  return (
    <nav aria-label="Primary navigation" className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[390px] z-30 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant/50 shadow-[0_-6px_20px_rgba(0,0,0,0.05)] px-gutter-sm py-gutter-xs grid grid-cols-5">
      {items.map((it) => {
        const isActive = it.key === active
        return (
          <Link key={it.key} to={it.to} className={`min-h-[56px] flex flex-col items-center justify-center gap-gutter-xs ${isActive ? 'text-light-primary' : 'text-light-on-surface-variant hover:text-light-primary'} transition-colors`}>
            <span className={`px-gutter-md py-0.5 rounded-full inline-flex items-center justify-center ${isActive ? 'bg-light-primary/10' : ''}`}>
              <span className="material-symbols-outlined text-[22px]" style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined} aria-hidden="true">{it.icon}</span>
            </span>
            <span className={`font-label text-label-sm ${isActive ? 'font-semibold' : ''}`}>{it.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}