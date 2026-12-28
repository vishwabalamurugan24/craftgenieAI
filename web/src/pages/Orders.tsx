import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { formatRupees } from '../lib/cart'
import { useOrders } from '../lib/orders'
import { useSold } from '../lib/sold'

export default function Orders() {
  const navigate = useNavigate()
  const orders = useOrders()
  const sold = useSold()
  const [view, setView] = useState<'buyer' | 'seller'>('buyer')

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
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface tracking-tight">Orders</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">Track craft shipments and recent buyer orders.</p>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button type="button" onClick={() => setView('buyer')} className={`min-h-[40px] px-gutter-lg rounded-full font-label text-label-md shrink-0 ${view === 'buyer' ? 'bg-light-primary text-light-on-primary shadow-[0_4px_12px_-2px_rgba(0,84,84,0.3)]' : 'bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface hover:bg-light-surface-container-low'}`}>Buyer Orders</button>
          <button type="button" onClick={() => setView('seller')} className={`min-h-[40px] px-gutter-lg rounded-full font-label text-label-md shrink-0 ${view === 'seller' ? 'bg-light-primary text-light-on-primary shadow-[0_4px_12px_-2px_rgba(0,84,84,0.3)]' : 'bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface hover:bg-light-surface-container-low'}`}>Sold Crafts</button>
        </div>

        {view === 'buyer' && (orders.length === 0 ? (
          <div className="flex flex-col items-center gap-gutter-md py-gutter-2xl text-center">
            <span className="material-symbols-outlined text-[48px] text-light-outline">local_shipping</span>
            <p className="font-headline text-headline-md text-light-on-surface">No orders yet</p>
            <p className="font-body text-body-md text-light-on-surface-variant">Place an order from the Craft Store to see it here.</p>
            <button
              type="button"
              onClick={() => navigate('/marketplace')}
              className="min-h-[48px] px-gutter-xl rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-[0_4px_12px_-2px_rgba(0,84,84,0.3)]"
            >
              Go to Craft Store
            </button>
          </div>
        ) : (
          <section className="flex flex-col gap-gutter-md">
            {orders.map((o, idx) => {
              const date = new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
              const first = o.items[0]
              const more = o.items.length - 1
              const isDelivered = o.status === 'Delivered'
              return (
                <article key={o.id} className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-lg p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">#{o.id}</span>
                    <span className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full ${isDelivered ? 'bg-success-container text-on-success-container' : 'bg-warning-container text-on-warning-container'}`}>
                      {o.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-gutter-md">
                    <img
                      src={first?.image_url || `/mockup/orders/image_${(idx % 2) + 1}.png`}
                      alt={first?.title || 'Order'}
                      className="w-16 h-16 rounded-lg object-cover border border-light-outline-variant/40 shrink-0"
                    />
                    <div className="flex-1 flex flex-col gap-gutter-xs min-w-0">
                      <h2 className="font-title text-title-md text-light-on-surface truncate">
                        {first?.title || 'Order'}{more > 0 ? ` + ${more} more` : ''}
                      </h2>
                      <p className="font-body text-body-md text-light-on-surface-variant">{date}</p>
                      <span className="font-title text-title-md text-light-primary tabular-nums">{formatRupees(o.total)}</span>
                    </div>
                  </div>
                </article>
              )
            })}
          </section>
        ))}

        {view === 'seller' && (sold.length === 0 ? (
          <div className="flex flex-col items-center gap-gutter-md py-gutter-2xl text-center">
            <span className="material-symbols-outlined text-[48px] text-light-outline">sell</span>
            <p className="font-headline text-headline-md text-light-on-surface">No sold crafts yet</p>
            <p className="font-body text-body-md text-light-on-surface-variant">Sold crafts will appear here after a buyer places an order.</p>
          </div>
        ) : (
          <section className="flex flex-col gap-gutter-md">
            {sold.map((s, idx) => (
              <article key={`${s.id}-${idx}`} className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-lg p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex items-center gap-gutter-md">
                <img
                  src={s.image_url || `/mockup/orders/image_${(idx % 2) + 1}.png`}
                  alt={s.title}
                  className="w-16 h-16 rounded-lg object-cover border border-light-outline-variant/40 shrink-0"
                />
                <div className="flex-1 flex flex-col gap-gutter-xs min-w-0">
                  <h2 className="font-title text-title-md text-light-on-surface truncate">{s.title}</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">Qty {s.quantity} · {new Date(s.soldAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  <span className="font-title text-title-md text-light-primary tabular-nums">{formatRupees(s.price * s.quantity)}</span>
                </div>
              </article>
            ))}
          </section>
        ))}
      </main>

      <BottomNav active="orders" />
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