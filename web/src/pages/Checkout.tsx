import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatRupees, useCart, clearCart } from '../lib/cart'
import { placeOrder, useOrders } from '../lib/orders'
import { addSold } from '../lib/sold'
import { useAuth } from '../lib/auth'
import { useT } from '../lib/i18n'
import BrandLogo from '../components/BrandLogo'

type PaymentMethod = 'UPI' | 'Cash on Delivery'


const inputClass =
  'w-full min-h-[48px] px-gutter-md rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none'

export default function Checkout() {
  const navigate = useNavigate()
  const items = useCart()
  const { session, user } = useAuth()
  const t = useT()
  const METHODS: { id: PaymentMethod; title: string; icon: string; sub: string }[] = [
    { id: 'UPI', title: 'UPI (GPay, PhonePe, BHIM)', icon: 'qr_code_2', sub: t('Direct payout to artisan bank') },
    { id: 'Cash on Delivery', title: t('Cash on Delivery'), icon: 'payments', sub: t('Pay when parcel arrives') },
  ]
  const orders = useOrders()
  const lastAddress = orders[0]?.address

  const [name, setName] = useState(lastAddress?.name || '')
  const [line1, setLine1] = useState(lastAddress?.line1 || '')
  const [city, setCity] = useState(lastAddress?.city || '')
  const [phone, setPhone] = useState(lastAddress?.phone || '')
  const [editing, setEditing] = useState(!(lastAddress?.name && lastAddress?.line1 && lastAddress?.city && lastAddress?.phone))
  const [method, setMethod] = useState<PaymentMethod>('UPI')
  const [error, setError] = useState('')

  const empty = items.length === 0
  const count = items.reduce((s, i) => s + i.quantity, 0)
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const addressValid = Boolean(name.trim() && line1.trim() && city.trim() && phone.replace(/\D/g, '').length === 10)

  const toggleEditing = () => {
    if (editing && !addressValid) {
      setError(t('Fill all address fields and a valid 10-digit phone number.'))
      return
    }
    setError('')
    setEditing((v) => !v)
  }

  const submit = async () => {
    setError('')
    if (!session) {
      navigate('/auth?next=/checkout')
      return
    }
    if (!addressValid) {
      setEditing(true)
      setError(t('Fill all address fields and a valid 10-digit phone number.'))
      return
    }
    await placeOrder(items, { name: name.trim(), line1: line1.trim(), city: city.trim(), phone }, method)
    await addSold(items)
    clearCart()
    navigate('/orders')
  }

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between">
      <div>
        <header className="sticky top-0 z-20 bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/cart')}
              aria-label={t('Back to Cart')}
              className="w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 shadow-sm inline-flex items-center justify-center hover:bg-light-surface-container-low transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_back</span>
            </button>
            <BrandLogo />
            <div className="w-11" />
          </div>
          <h1 className="font-title text-title-lg text-light-on-surface tracking-tight">{t('Checkout')}</h1>
        </header>

        <main className="px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
          {empty ? (
            <div className="flex flex-col items-center gap-gutter-md py-gutter-2xl text-center">
              <span className="material-symbols-outlined text-[48px] text-light-outline">shopping_cart</span>
              <p className="font-headline text-headline-md text-light-on-surface">{t('Your cart is empty')}</p>
              <p className="font-body text-body-md text-light-on-surface-variant">{t('Add a handmade craft before checkout.')}</p>
              <button
                type="button"
                onClick={() => navigate('/marketplace')}
                className="min-h-[48px] px-gutter-xl rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-[0_4px_12px_-2px_rgba(0,84,84,0.3)]"
              >
                {t('Continue Shopping')}
              </button>
            </div>
          ) : (
            <>
              <section className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-title-md text-light-on-surface">{t('Delivery Address')}</h2>
                  <button
                    type="button"
                    onClick={toggleEditing}
                    className="font-label text-label-md text-light-primary px-gutter-sm py-gutter-xs rounded-full hover:bg-light-primary/10 transition-colors"
                  >
                    {editing ? t('Done') : t('Change')}
                  </button>
                </div>
                {user?.email && (
                  <p className="font-body text-body-md text-light-on-surface-variant">{t('Ordering as')} {user.email}</p>
                )}
                {editing ? (
                  <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Full name')} autoComplete="name" className={inputClass} />
                    <input value={line1} onChange={(e) => setLine1(e.target.value)} placeholder={t('Address line 1')} autoComplete="street-address" className={inputClass} />
                    <input value={city} onChange={(e) => setCity(e.target.value)} placeholder={t('City, State, PIN')} autoComplete="address-level2" className={inputClass} />
                    <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder={t('Phone number')} inputMode="tel" autoComplete="tel" className={inputClass} />
                  </div>
                ) : (
                  <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
                    <p className="font-body text-body-md text-light-on-surface">{name}</p>
                    <p className="font-body text-body-md text-light-on-surface-variant">{line1}, {city}</p>
                    <p className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">{phone}</p>
                  </div>
                )}
              </section>

              <section className="flex flex-col gap-gutter-sm">
                <h2 className="font-title text-title-md text-light-on-surface">{t('Payment Method')}</h2>
                {METHODS.map((m) => {
                  const active = method === m.id
                  return (
                    <label
                      key={m.id}
                      className={`rounded-xl p-gutter-lg flex items-center justify-between cursor-pointer transition-colors ${active ? 'bg-light-primary/5 border-2 border-light-primary shadow-[0_4px_14px_-4px_rgba(0,84,84,0.12)]' : 'bg-light-surface-container-lowest border border-light-outline-variant/50 shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] hover:bg-light-surface-container-low'}`}
                    >
                      <div className="flex items-center gap-gutter-md">
                        <div className={`w-10 h-10 rounded-lg inline-flex items-center justify-center shrink-0 ${active ? 'bg-light-primary/10 text-light-primary' : 'bg-light-surface-container-low text-light-on-surface-variant'}`}>
                          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">{m.icon}</span>
                        </div>
                        <div>
                          <p className="font-title text-title-md text-light-on-surface">{m.title}</p>
                          <p className="font-body text-body-md text-light-on-surface-variant">{m.sub}</p>
                        </div>
                      </div>
                      <input
                        type="radio"
                        name="payment"
                        checked={active}
                        onChange={() => setMethod(m.id)}
                        className="w-5 h-5 accent-light-primary"
                      />
                    </label>
                  )
                })}
              </section>

              <section className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex flex-col gap-gutter-sm">
                <h2 className="font-title text-title-md text-light-on-surface">{t('Order Summary')} ({count} {count === 1 ? t('item') : t('items')})</h2>
                <div className="flex flex-col gap-gutter-xs">
                  {items.map((it) => (
                    <div key={it.id} className="flex justify-between font-body text-body-md text-light-on-surface-variant">
                      <span className="truncate pr-gutter-sm">{it.title} × {it.quantity}</span>
                      <span className="shrink-0 tabular-nums">{formatRupees(it.price * it.quantity)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between font-body text-body-md text-light-on-surface-variant">
                    <span>{t('India Post Artisan Shipping')}</span>
                    <span className="text-success">{t('Free')}</span>
                  </div>
                </div>
                <div className="border-t border-light-outline-variant/40 pt-gutter-sm flex justify-between items-center">
                  <span className="font-body text-body-md text-light-on-surface-variant">{t('Total Amount')}</span>
                  <span className="font-headline text-headline-md text-light-primary tabular-nums">{formatRupees(total)}</span>
                </div>
                <p className="font-label text-label-sm text-success font-semibold">{t('100% goes to verified artisan SHG')}</p>
              </section>

              {error && <p className="font-label text-label-md text-light-error">{error}</p>}
            </>
          )}
        </main>
      </div>

      <footer className="sticky bottom-0 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant/50 px-page-margin py-gutter-md">
        {empty ? (
          <button onClick={() => navigate('/marketplace')} className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)] hover:bg-light-primary-container transition-colors">
            <span>{t('Continue Shopping')}</span>
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_forward</span>
          </button>
        ) : (
          <button onClick={submit} className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)] hover:bg-light-primary-container transition-colors">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">lock</span>
            <span>{t('Pay')} {formatRupees(total)} &amp; {t('Place Order')}</span>
          </button>
        )}
      </footer>
    </div>
  )
}