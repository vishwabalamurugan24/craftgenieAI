import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getRole, roleHome, setRole as saveRole } from '../lib/role'
import { useT } from '../lib/i18n'
import { getLangNative } from '../lib/language'

export default function Welcome() {
  const [role, setRole] = useState<'seller' | 'buyer'>(() => getRole() || 'seller')
  const navigate = useNavigate()
  const t = useT()
  const isSeller = role === 'seller'

  const choose = (next: 'seller' | 'buyer') => {
    setRole(next)
    saveRole(next)
  }

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between px-page-margin py-gutter-xl gap-gutter-xl">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-gutter-sm">
          <img src="/logo-mark.png" alt="CraftGenie logo" className="w-10 h-10 rounded-lg object-contain bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm p-0.5 shrink-0" />
          <span className="font-title text-title-lg text-light-on-surface tracking-tight">CraftGenie</span>
        </div>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="min-h-[40px] px-gutter-md rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm text-light-on-surface font-label text-label-md inline-flex items-center gap-gutter-xs"
        >
          <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">translate</span>
          <span className="font-label text-label-md">{getLangNative()}</span>
        </button>
      </header>

      <main className="flex flex-col gap-gutter-xl">
        <div className="bg-gradient-to-b from-light-surface-container-lowest to-light-surface-container-low border border-light-outline-variant/50 rounded-xl p-gutter-xl shadow-[0_8px_24px_-6px_rgba(0,84,84,0.1)] flex flex-col items-center text-center gap-gutter-md">
          <div className="w-36 h-36 rounded-full bg-light-secondary-container p-1 shadow-[0_10px_24px_-4px_rgba(144,77,0,0.28)]">
            <img src="/mockup/welcome/image_1.png" alt="CraftGenie AI business manager" className="w-full h-full rounded-full object-cover border-2 border-light-surface-container-lowest" />
          </div>
          <h1 className="font-display text-display-lg-mobile text-light-on-surface text-balance">
            {t('Sell Your Craft Online Using Only Your Voice')}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {t('No typing. No English needed. List handmade items on eSARAS and Indiahandmade in 5 simple steps.')}
          </p>
        </div>

        <section className="flex flex-col gap-gutter-md" aria-label={t('How CraftGenie works')}>
          <article className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-lg p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex items-center gap-gutter-md">
            <span className="w-12 h-12 rounded-lg bg-light-primary/10 text-light-primary inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">photo_camera</span>
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-md text-light-on-surface">{t('1. Snap a Photo')}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-balance">{t('AI cleans messy backgrounds into studio shots.')}</p>
            </div>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-lg p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex items-center gap-gutter-md">
            <span className="w-12 h-12 rounded-lg bg-light-secondary-container/30 text-light-secondary inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">mic</span>
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-md text-light-on-surface">{t('2. Speak in Your Language')}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">{t('We write English & Hindi listings for you.')}</p>
            </div>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-lg p-gutter-lg shadow-[0_4px_16px_-4px_rgba(0,0,0,0.05)] flex items-center gap-gutter-md">
            <span className="w-12 h-12 rounded-lg bg-success-container text-on-success-container inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">storefront</span>
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-md text-light-on-surface">{t('3. Fair Price & Publish')}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">{t('Get fair price ranges and share to WhatsApp & eSARAS.')}</p>
            </div>
          </article>
        </section>

        <div className="flex flex-col gap-gutter-sm" aria-label={t('Choose your role')}>
          <p className="font-label text-label-md text-light-on-surface-variant text-center">{t('Choose how you would like to continue.')}</p>
          <button
            onClick={() => choose('seller')}
            className={`w-full rounded-xl p-gutter-lg flex items-center gap-gutter-md text-left bg-light-surface-container-lowest ${isSeller ? 'border-2 border-light-primary shadow-[0_6px_18px_-4px_rgba(0,84,84,0.14)]' : 'border border-light-outline-variant/50 shadow-[0_4px_14px_-4px_rgba(0,0,0,0.05)]'}`}
          >
            <div className="w-12 h-12 rounded-lg bg-light-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-light-on-primary" aria-hidden="true">storefront</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-title text-title-lg text-light-on-surface">{t('Product Seller')}</div>
              <div className="font-body text-body-md text-light-on-surface-variant">{t('List and sell your handmade crafts')}</div>
            </div>
            <span className={`material-symbols-outlined ${isSeller ? 'text-light-primary' : 'text-light-outline-variant'}`} style={isSeller ? { fontVariationSettings: "'FILL' 1" } : undefined} aria-hidden="true">
              {isSeller ? 'check_circle' : 'radio_button_unchecked'}
            </span>
          </button>

          <button
            onClick={() => choose('buyer')}
            className={`w-full rounded-xl p-gutter-lg flex items-center gap-gutter-md text-left bg-light-surface-container-lowest ${!isSeller ? 'border-2 border-light-primary shadow-[0_6px_18px_-4px_rgba(0,84,84,0.14)]' : 'border border-light-outline-variant/50 shadow-[0_4px_14px_-4px_rgba(0,0,0,0.05)]'}`}
          >
            <div className="w-12 h-12 rounded-lg bg-light-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-light-on-secondary-container" aria-hidden="true">shopping_bag</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-title text-title-lg text-light-on-surface">{t('Product Buyer')}</div>
              <div className="font-body text-body-md text-light-on-surface-variant">{t('Discover and buy authentic crafts')}</div>
            </div>
            <span className={`material-symbols-outlined ${!isSeller ? 'text-light-primary' : 'text-light-outline-variant'}`} style={!isSeller ? { fontVariationSettings: "'FILL' 1" } : undefined} aria-hidden="true">
              {!isSeller ? 'check_circle' : 'radio_button_unchecked'}
            </span>
          </button>
        </div>
      </main>

      <footer className="flex flex-col gap-gutter-sm pb-gutter-md">
        <button
          onClick={() => navigate(`/auth?next=${roleHome(role)}&view=email&mode=register`)}
          className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)]"
        >
          {t('Sign Up')}
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">person_add</span>
        </button>
        <button
          onClick={() => navigate(`/auth?next=${roleHome(role)}&view=email&mode=login`)}
          className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60 font-label text-label-lg"
        >
          {t('Login')}
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">login</span>
        </button>
        <button onClick={() => navigate('/')} className="min-h-[48px] inline-flex items-center justify-center gap-gutter-xs text-light-on-surface-variant font-label text-label-md">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">translate</span>
          {t('Change Language')}
        </button>
      </footer>
    </div>
  )
}
