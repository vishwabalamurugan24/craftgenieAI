import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getListings } from '../lib/api'
import type { Listing } from '../lib/api'
import { addToCart, useCart, formatRupees } from '../lib/cart'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const cart = useCart()
  const cartCount = cart.reduce((n, i) => n + i.quantity, 0)
  const [product, setProduct] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    getListings()
      .then((list) => {
        if (!alive) return
        setProduct(list.find((p) => String(p.id) === String(id)) || null)
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [id])

  const title = product?.title || 'Craft Details'
  const price = Number(product?.price) || 0
  const image = product?.image_url || '/mockup/product_detail/image_1.png'
  const desc = (product as any)?.description_en || (product as any)?.description || ''
  const artisan = product?.artisan_name || product?.artisan || 'Artisan'
  const location = product?.location || ''

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col">
      <header className="sticky top-0 z-20 bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex items-center justify-between">
        <Link to="/marketplace" aria-label="Back to Marketplace" className="w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 shadow-sm inline-flex items-center justify-center hover:bg-light-surface-container-low transition-colors">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_back</span>
        </Link>
        <span className="font-title text-title-md text-light-on-surface tracking-tight">Craft Details</span>
        <Link to="/cart" aria-label="View Cart" className="w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 shadow-sm inline-flex items-center justify-center relative hover:bg-light-surface-container-low transition-colors">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">shopping_bag</span>
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm inline-flex items-center justify-center tabular-nums shadow-sm">{cartCount}</span>
          )}
        </Link>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg pb-24 flex flex-col gap-gutter-lg">
        <div className="rounded-xl overflow-hidden border border-light-outline-variant/50 bg-light-surface-container-lowest shadow-[0_8px_24px_-6px_rgba(0,84,84,0.1)]">
          <img src={image} alt={title} className="w-full h-64 object-cover" />
        </div>

        <section className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm bg-light-surface-container-lowest border border-light-outline-variant/60 px-gutter-sm py-gutter-xs rounded-full text-light-tertiary shadow-sm">Verified Handmade • eSARAS</span>
            <span className="font-label text-label-sm bg-success-container text-on-success-container px-gutter-sm py-gutter-xs rounded-full">In Stock</span>
          </div>
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface tracking-tight pt-gutter-xs">
            {loading ? 'Loading…' : (product ? title : 'Product not found')}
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
            <h2 className="font-title text-title-md text-light-on-surface">Crafted by {artisan}</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">{location}</p>
          </div>
        </section>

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
          <span>Add to Cart • {formatRupees(price)}</span>
        </button>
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