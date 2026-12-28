import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getListings, type Listing } from '../lib/api'
import { formatRupees, useCart } from '../lib/cart'

export default function Marketplace() {
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const cart = useCart()
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0)

  useEffect(() => {
    let active = true
    getListings()
      .then((list) => {
        if (active) setListings(list)
      })
      .catch((e) => {
        if (active) setError(e.message || 'Could not load the store.')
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
            <span>हिन्दी</span>
          </Link>
          <Link to="/cart" aria-label="Shopping cart" className="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface inline-flex items-center justify-center relative">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">shopping_bag</span>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm inline-flex items-center justify-center tabular-nums shadow-sm">{cartCount}</span>
            )}
          </Link>
        </div>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg pb-24 flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">Artisan Marketplace</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">Direct from verified rural weavers &amp; craft guilds.</p>
        </div>

        <div className="relative flex items-center">
          <span className="material-symbols-outlined absolute left-4 text-light-primary text-[20px]" aria-hidden="true">search</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pottery, handloom, brass..."
            aria-label="Search marketplace"
            className="w-full min-h-[48px] pl-11 pr-gutter-lg rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-[0_4px_14px_-4px_rgba(0,0,0,0.05)] text-light-on-surface font-body text-body-md placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>

        <div className="flex items-center gap-gutter-sm overflow-x-auto pb-gutter-xs">
          <button type="button" className="min-h-10 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-md shadow-sm shrink-0">All Crafts</button>
          <button type="button" className="min-h-10 px-gutter-lg rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-on-surface font-label text-label-md shrink-0">Handloom</button>
          <button type="button" className="min-h-10 px-gutter-lg rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-on-surface font-label text-label-md shrink-0">Pottery</button>
          <button type="button" className="min-h-10 px-gutter-lg rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-on-surface font-label text-label-md shrink-0">Brassware</button>
          <button type="button" className="min-h-10 px-gutter-lg rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-on-surface font-label text-label-md shrink-0">Bamboo</button>
        </div>

        {error && <p className="font-label text-label-md text-light-error">{error}</p>}

        {loading ? (
          <p className="font-body text-body-md text-light-on-surface-variant py-gutter-xl text-center">Loading products…</p>
        ) : filtered.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant py-gutter-xl text-center">
            {listings.length === 0 ? 'No products listed yet.' : 'No products match your search.'}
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