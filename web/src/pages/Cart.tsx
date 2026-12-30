import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { formatRupees, removeFromCart, setQty, useCart } from '../lib/cart'
import { useT } from '../lib/i18n'
import BrandLogo from '../components/BrandLogo'

export default function Cart() {
  const navigate = useNavigate()
  const { session } = useAuth()
  const items = useCart()
  const t = useT()
  const count = items.reduce((s, i) => s + i.quantity, 0)
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const empty = items.length === 0

  const goCheckout = () => {
    if (!session) {
      navigate('/auth?next=/checkout')
      return
    }
    navigate('/checkout')
  }

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between">
      <div>
        <header className="sticky top-0 z-20 bg-light-surface/90 backdrop-blur-md border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/marketplace')}
              aria-label={t('Back to Marketplace')}
              className="w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 shadow-sm inline-flex items-center justify-center hover:bg-light-surface-container-low transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_back</span>
            </button>
            <BrandLogo />
            <div className="w-11" />
          </div>
          <h1 className="font-title text-title-lg text-light-on-surface tracking-tight">{t('Your Cart')} ({count})</h1>
        </header>

        <main className="px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
          {empty ? (
            <div className="flex flex-col items-center gap-gutter-md py-gutter-2xl text-center">
              <span className="material-symbols-outlined text-[48px] text-light-outline">shopping_cart</span>
              <p className="font-headline text-headline-md text-light-on-surface">{t('Your cart is empty')}</p>
              <p className="font-body text-body-md text-light-on-surface-variant">{t('Browse the Craft Store and add a handmade craft.')}</p>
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
              <section className="flex flex-col gap-gutter-md">
                {items.map((it) => (
                  <article key={it.id} className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl p-gutter-md shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex items-center gap-gutter-md">
                    {it.image_url ? (
                      <img src={it.image_url} alt={it.title} className="w-20 h-20 rounded-lg object-cover border border-light-outline-variant/40 shrink-0" />
                    ) : (
                      <div className="w-20 h-20 rounded-lg bg-light-surface-container-low border border-light-outline-variant/40 shrink-0" />
                    )}
                    <div className="flex-1 flex flex-col gap-gutter-xs min-w-0">
                      <div className="flex items-start justify-between gap-gutter-xs">
                        <h2 className="font-title text-title-md text-light-on-surface truncate">{it.title}</h2>
                        <button
                          onClick={() => removeFromCart(it.id)}
                          aria-label={`${t('Remove')} ${it.title}`}
                          className="w-7 h-7 -mt-0.5 -mr-1 shrink-0 inline-flex items-center justify-center rounded-full text-light-outline hover:text-light-error hover:bg-light-surface-container-low transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                        </button>
                      </div>
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        By {it.artisan || 'a CraftGenie artisan'}{it.location ? ` • ${it.location}` : ''}
                      </p>
                      <div className="flex items-center justify-between pt-gutter-xs">
                        <span className="font-title text-title-md text-light-primary tabular-nums">{formatRupees(it.price)}</span>
                        <div className="inline-flex items-center gap-gutter-sm border border-light-outline-variant/60 rounded-full px-gutter-sm py-gutter-xs bg-light-surface-container-low">
                          <button
                            type="button"
                            onClick={() => setQty(it.id, it.quantity - 1)}
                            aria-label={`${t('Decrease')} ${it.title}`}
                            className="w-6 h-6 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary"
                          >
                            −
                          </button>
                          <span className="font-mono text-mono-md tabular-nums">{it.quantity}</span>
                          <button
                            type="button"
                            onClick={() => setQty(it.id, it.quantity + 1)}
                            aria-label={`${t('Increase')} ${it.title}`}
                            className="w-6 h-6 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </section>

              <section className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex flex-col gap-gutter-sm">
                <div className="flex justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">{t('Items Subtotal')}</span>
                  <span className="font-body text-body-md text-light-on-surface tabular-nums">{formatRupees(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">{t('India Post Artisan Shipping')}</span>
                  <span className="font-body text-body-md text-success tabular-nums">{t('Free')}</span>
                </div>
                <div className="border-t border-light-outline-variant/40 pt-gutter-sm flex justify-between items-center">
                  <span className="font-title text-title-md text-light-on-surface">{t('Total Payable')}</span>
                  <span className="font-headline text-headline-md text-light-primary tabular-nums">{formatRupees(subtotal)}</span>
                </div>
              </section>
            </>
          )}
        </main>
      </div>

      <footer className="sticky bottom-0 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant/50 px-page-margin py-gutter-md">
        <button
          onClick={empty ? () => navigate('/marketplace') : goCheckout}
          className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)] hover:bg-light-primary-container transition-colors"
        >
          <span>{empty ? t('Continue Shopping') : `${t('Proceed to Checkout')} • ${formatRupees(subtotal)}`}</span>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_forward</span>
        </button>
      </footer>
    </div>
  )
}