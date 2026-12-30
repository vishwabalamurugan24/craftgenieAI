import { Link } from 'react-router-dom'
import { getRole } from '../lib/role'
import { useT } from '../lib/i18n'

type Item = { key: string; icon: string; label: string; to: string }

export default function BottomNav({ active }: { active: string }) {
  const t = useT()
  const role = getRole()
  const sellerItems: Item[] = [
    { key: 'home', icon: 'home', label: t('Home'), to: '/home' },
    { key: 'listings', icon: 'inventory_2', label: t('My Products'), to: '/my-products' },
    { key: 'profile', icon: 'person', label: t('Profile'), to: '/profile' },
  ]
  const buyerItems: Item[] = [
    { key: 'home', icon: 'home', label: t('Home'), to: '/marketplace' },
    { key: 'orders', icon: 'local_shipping', label: t('Order'), to: '/orders' },
    { key: 'payment', icon: 'payments', label: t('Payment'), to: '/checkout' },
    { key: 'profile', icon: 'person', label: t('Profile'), to: '/profile' },
  ]
  const items = role === 'buyer' ? buyerItems : sellerItems
  const gridCols = role === 'buyer' ? 'grid-cols-4' : 'grid-cols-3'
  return (
    <nav
      aria-label={t('Primary navigation')}
      className={`fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[390px] z-30 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant/50 shadow-[0_-6px_20px_rgba(0,0,0,0.05)] px-gutter-sm py-gutter-xs grid ${gridCols}`}
    >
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