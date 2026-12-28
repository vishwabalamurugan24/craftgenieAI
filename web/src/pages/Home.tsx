import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { getDrafts, getListings, type Listing } from '../lib/api'
import { useAuth } from '../lib/auth'
import { formatRupees } from '../lib/cart'

export default function Home() {
  const navigate = useNavigate()
  const { profile, user } = useAuth()
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([getListings(), getDrafts()])
      .then(([activeList, drafts]) => {
        if (!active) return
        setListings([...activeList, ...drafts])
      })
      .catch((e) => {
        if (active) setError(e.message || 'Could not load listings.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const name = profile?.name || user?.email?.split('@')[0] || 'Artisan'
  const draftCount = listings.filter((l) => l.status === 'draft').length
  const recent = listings.slice(0, 2)

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col">
      <header className="sticky top-0 z-20 bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex items-center justify-between">
        <div className="flex items-center gap-gutter-sm">
          <img src="/logo-mark.png" alt="CraftGenie" className="w-11 h-11 object-contain" />
          <span className="font-title text-title-lg text-light-on-surface tracking-tight">CraftGenie</span>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <Link to="/" className="min-h-[36px] px-gutter-md rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface font-label text-label-md inline-flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">translate</span>
            <span>हिन्दी</span>
          </Link>
          <Link to="/cart" aria-label="Shopping cart" className="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface inline-flex items-center justify-center relative">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">shopping_bag</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg pb-24 flex flex-col gap-gutter-xl">
        <section className="flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
              Namaste, {name}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {loading ? 'Loading listings…' : `${listings.length} active listing${listings.length === 1 ? '' : 's'}`}
            </p>
          </div>
          <button type="button" aria-label="Open Genie Voice Help" className="relative w-14 h-14 rounded-full bg-light-secondary-container p-0.5 shadow-[0_6px_16px_-2px_rgba(144,77,0,0.3)] shrink-0">
            <img src="/mockup/home/image_1.png" alt="Genie Voice Assistant" className="w-full h-full rounded-full object-cover border-2 border-light-surface-container-lowest" />
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-success border-2 border-light-surface-container-lowest" />
          </button>
        </section>

        <section className="relative overflow-hidden bg-gradient-to-br from-light-primary via-light-primary-container to-light-primary text-light-on-primary rounded-xl p-gutter-xl shadow-[0_14px_30px_-8px_rgba(0,84,84,0.38)] flex flex-col gap-gutter-lg">
          <div className="flex items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <span className="self-start font-label text-label-sm bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-gutter-xs rounded-full uppercase tracking-wider">5-Step Voice Studio</span>
              <h2 className="font-headline text-headline-md text-light-on-primary">
                Create a New Product
              </h2>
              <p className="font-body text-body-md text-light-on-primary-container">
                Snap a photo, speak in Hindi, and publish in under 5 minutes.
              </p>
            </div>
            <span className="w-12 h-12 rounded-lg bg-light-surface-container-lowest/15 text-light-on-primary inline-flex items-center justify-center shrink-0 border border-light-on-primary/15">
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">add_a_photo</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/snap')}
            className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-surface-container-lowest text-light-primary font-label text-label-lg shadow-md inline-flex items-center justify-center gap-gutter-sm"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">photo_camera</span>
            <span>Start New Product</span>
          </button>
        </section>

        <section className="grid grid-cols-2 gap-gutter-md">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-lg p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant">This Month</span>
              <span className="w-7 h-7 rounded-full bg-success-container text-on-success-container inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">trending_up</span>
              </span>
            </div>
            <span className="font-headline text-headline-lg-mobile text-light-on-surface tabular-nums">₹8,450</span>
            <span className="font-label text-label-sm text-success">7 orders delivered</span>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-lg p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant">Pending Drafts</span>
              <span className="w-7 h-7 rounded-full bg-warning-container text-on-warning-container inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">edit_note</span>
              </span>
            </div>
            <span className="font-headline text-headline-lg-mobile text-light-on-surface tabular-nums">{draftCount}</span>
            <Link to="/my-products" className="font-label text-label-sm text-light-primary underline">Resume listing</Link>
          </div>
        </section>

        <section className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-light-on-surface">Recent Listings</h2>
            <Link to="/my-products" className="font-label text-label-md text-light-primary px-gutter-md py-gutter-xs rounded-full bg-light-primary/10">See all</Link>
          </div>

          {error && <p className="font-label text-label-md text-light-error">{error}</p>}

          {loading ? (
            <p className="font-body text-body-md text-light-on-surface-variant">Loading…</p>
          ) : recent.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant">No products yet. Tap Start New Product to add one.</p>
          ) : (
            recent.map((item, idx) => (
              <article key={item.id} className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-lg p-gutter-md shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex items-center gap-gutter-md">
                <img
                  src={item.image_url || `/mockup/home/image_${idx === 0 ? 2 : 3}.png`}
                  alt={item.title}
                  className="w-20 h-20 rounded-md object-cover border border-light-outline-variant/40 shrink-0"
                />
                <div className="flex-1 flex flex-col gap-gutter-xs min-w-0">
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <h3 className="font-title text-title-md text-light-on-surface truncate">{item.title}</h3>
                    <span className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full shrink-0 ${item.status === 'draft' ? 'bg-warning-container text-on-warning-container' : 'bg-success-container text-on-success-container'}`}>
                      {item.status === 'draft' ? 'Draft' : 'Live'}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                    {formatRupees(Number(item.price) || 0)}
                  </p>
                </div>
              </article>
            ))
          )}
        </section>
      </main>

      <BottomNav active="home" />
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