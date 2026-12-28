import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'

export default function Profile() {
  const navigate = useNavigate()
  const { user, profile, signOut } = useAuth()
  const name = profile?.name || user?.email?.split('@')[0] || 'Guest'
  const initials = name
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  const phone = user?.phone || user?.email || ''

  const handleSignOut = async () => {
    await signOut()
    navigate('/auth')
  }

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
        <section className="bg-gradient-to-br from-light-surface-container-lowest to-light-primary/5 border border-light-outline-variant/50 rounded-xl p-gutter-lg shadow-[0_8px_24px_-6px_rgba(0,84,84,0.08)] flex items-center gap-gutter-md">
          <div className="w-16 h-16 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-headline-md shrink-0 shadow-sm">
            {initials}
          </div>
          <div className="flex-1 flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-md text-light-on-surface tracking-tight">{name}</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">{profile?.village || 'Bhuj, Gujarat'} • {profile?.craft_type || 'Artisan'}</p>
            {phone && <span className="font-mono text-mono-md text-light-primary tabular-nums">{phone}</span>}
          </div>
        </section>

        <section className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] divide-y divide-light-outline-variant/40 overflow-hidden">
          <Link to="/my-products" className="p-gutter-lg flex items-center justify-between hover:bg-light-surface-container-low transition-colors">
            <div className="flex items-center gap-gutter-md">
              <div className="w-10 h-10 rounded-lg bg-light-primary/10 text-light-primary inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">inventory_2</span>
              </div>
              <div>
                <p className="font-title text-title-md text-light-on-surface">My Products</p>
                <p className="font-body text-body-md text-light-on-surface-variant">Manage your listings</p>
              </div>
            </div>
            <span className="material-symbols-outlined text-light-on-surface-variant text-[20px]" aria-hidden="true">chevron_right</span>
          </Link>

          <Link to="/orders" className="p-gutter-lg flex items-center justify-between hover:bg-light-surface-container-low transition-colors">
            <div className="flex items-center gap-gutter-md">
              <div className="w-10 h-10 rounded-lg bg-light-secondary/10 text-light-secondary inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">local_shipping</span>
              </div>
              <div>
                <p className="font-title text-title-md text-light-on-surface">Orders</p>
                <p className="font-body text-body-md text-light-on-surface-variant">Track shipments</p>
              </div>
            </div>
            <span className="material-symbols-outlined text-light-on-surface-variant text-[20px]" aria-hidden="true">chevron_right</span>
          </Link>

          <Link to="/marketplace" className="p-gutter-lg flex items-center justify-between hover:bg-light-surface-container-low transition-colors">
            <div className="flex items-center gap-gutter-md">
              <div className="w-10 h-10 rounded-lg bg-light-tertiary/10 text-light-tertiary inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">storefront</span>
              </div>
              <div>
                <p className="font-title text-title-md text-light-on-surface">Craft Store</p>
                <p className="font-body text-body-md text-light-on-surface-variant">Browse handmade crafts</p>
              </div>
            </div>
            <span className="material-symbols-outlined text-light-on-surface-variant text-[20px]" aria-hidden="true">chevron_right</span>
          </Link>

          <Link to="/" className="p-gutter-lg flex items-center justify-between hover:bg-light-surface-container-low transition-colors">
            <div className="flex items-center gap-gutter-md">
              <div className="w-10 h-10 rounded-lg bg-light-primary/10 text-light-primary inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">translate</span>
              </div>
              <div>
                <p className="font-title text-title-md text-light-on-surface">App Language</p>
                <p className="font-body text-body-md text-light-on-surface-variant">हिन्दी (Hindi) • Voice enabled</p>
              </div>
            </div>
            <span className="material-symbols-outlined text-light-on-surface-variant text-[20px]" aria-hidden="true">chevron_right</span>
          </Link>

          <div className="p-gutter-lg flex items-center justify-between">
            <div className="flex items-center gap-gutter-md">
              <div className="w-10 h-10 rounded-lg bg-light-tertiary/10 text-light-tertiary inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">badge</span>
              </div>
              <div>
                <p className="font-title text-title-md text-light-on-surface">Indiahandmade / eSARAS ID</p>
                <p className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">IHM-GJ-88412</p>
              </div>
            </div>
            <span className="font-label text-label-sm bg-success-container text-on-success-container px-gutter-sm py-gutter-xs rounded-full">Verified</span>
          </div>

          <button type="button" className="w-full p-gutter-lg flex items-center justify-between text-left hover:bg-light-surface-container-low transition-colors">
            <div className="flex items-center gap-gutter-md">
              <div className="w-10 h-10 rounded-lg bg-light-secondary/10 text-light-secondary inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">support_agent</span>
              </div>
              <div>
                <p className="font-title text-title-md text-light-on-surface">Voice Help from Genie</p>
                <p className="font-body text-body-md text-light-on-surface-variant">Guided walkthrough in your language</p>
              </div>
            </div>
            <span className="material-symbols-outlined text-light-on-surface-variant text-[20px]" aria-hidden="true">volume_up</span>
          </button>
        </section>

        {user ? (
          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-[48px] w-full rounded-full bg-light-error-container text-light-on-error-container font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-sm hover:opacity-90 transition-opacity"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">logout</span>
            <span>Sign Out</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate('/auth')}
            className="min-h-[48px] w-full rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-sm hover:bg-light-primary-container transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">login</span>
            <span>Login or Sign Up</span>
          </button>
        )}
      </main>

      <BottomNav active="profile" />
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