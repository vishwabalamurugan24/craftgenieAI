import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useT } from '../lib/i18n'
import { speakText } from '../lib/language'
import BrandLogo from '../components/BrandLogo'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const OTP_LENGTH = 6

export default function Auth() {
  const navigate = useNavigate()
  const t = useT()
  const [params] = useSearchParams()
  const next = params.get('next') || '/home'
  const { sendOtp, verifyOtp } = useAuth()

  const initialView = params.get('view') === 'email' ? 'email' : 'phone'
  const initialMode = params.get('mode') === 'register' ? 'register' : 'login'
  const [view, setView] = useState<'phone' | 'email'>(initialView)
  const speakHelp = () =>
    view === 'email'
      ? speakText(t('Enter your email address and password. Tap Login to sign in, or Create Account to make a new account.'))
      : speakText(t('Enter your ten digit mobile number. We will send you an OTP by SMS. Type the OTP and tap verify to sign in.'))
  const [phone, setPhone] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''))
  const [resendIn, setResendIn] = useState(0)
  const [sending, setSending] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const otpRefs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    if (resendIn <= 0) return
    const timer = window.setInterval(() => setResendIn((s) => (s > 1 ? s - 1 : 0)), 1000)
    return () => window.clearInterval(timer)
  }, [resendIn])

  const fullPhone = `+91${phone}`

  const requestOtp = async () => {
    setError('')
    setNotice('')
    if (!/^\d{10}$/.test(phone)) {
      setError(t('Enter your 10-digit mobile number.'))
      return
    }
    setSending(true)
    try {
      await sendOtp(fullPhone)
      setOtpSent(true)
      setOtp(Array(OTP_LENGTH).fill(''))
      setResendIn(30)
      setNotice(`OTP sent via SMS to +91 ${phone.slice(0, 5)} ${phone.slice(5)}`)
      window.setTimeout(() => otpRefs.current[0]?.focus(), 50)
    } catch (e: any) {
      setError(e?.message || t('Could not send the OTP.'))
    } finally {
      setSending(false)
    }
  }

  const verify = async () => {
    setError('')
    const token = otp.join('')
    if (token.length !== OTP_LENGTH) {
      setError(`${t('Enter the')} ${OTP_LENGTH}${t('-digit OTP.')}`)
      return
    }
    setVerifying(true)
    try {
      await verifyOtp(fullPhone, token)
      navigate(next, { replace: true })
    } catch (e: any) {
      setError(e?.message || t('Could not verify the OTP.'))
    } finally {
      setVerifying(false)
    }
  }

  const setDigit = (index: number, value: string) => {
    const digits = value.replace(/\D/g, '')
    if (!digits) {
      setOtp((prev) => prev.map((d, i) => (i === index ? '' : d)))
      return
    }
    setOtp((prev) => {
      const nextOtp = [...prev]
      let i = index
      for (const ch of digits) {
        if (i >= OTP_LENGTH) break
        nextOtp[i] = ch
        i += 1
      }
      return nextOtp
    })
    const jump = Math.min(index + digits.length, OTP_LENGTH - 1)
    otpRefs.current[jump]?.focus()
  }

  const onOtpKey = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }
    if (e.key === 'ArrowLeft' && index > 0) otpRefs.current[index - 1]?.focus()
    if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) otpRefs.current[index + 1]?.focus()
  }

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between px-page-margin py-gutter-xl gap-gutter-xl">
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => (view === 'phone' ? navigate('/welcome') : setView('phone'))}
          aria-label={t("Go back")}
          className="w-12 h-12 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 shadow-sm inline-flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">arrow_back</span>
        </button>
        <BrandLogo />
        <button
          type="button"
          onClick={speakHelp}
          className="min-h-[40px] px-gutter-lg py-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md shadow-sm inline-flex items-center gap-gutter-xs"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">volume_up</span>
          <span className="font-label text-label-md">{t('Hear Help')}</span>
        </button>
      </header>

      {view === 'phone' ? (
        <main className="flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-display text-display-lg-mobile text-light-on-surface">
              {t('Sign In with Phone')}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {t('Enter your 10-digit mobile number.')} {t('We will send a')} {OTP_LENGTH}{t('-digit OTP—no password needed.')}
            </p>
          </div>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl p-gutter-xl shadow-[0_8px_24px_-6px_rgba(0,84,84,0.08)] flex flex-col gap-gutter-lg">
            <label className="w-full flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">{t('Mobile Number')}</span>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 text-light-primary text-[20px]" aria-hidden="true">call</span>
                <span className="absolute left-11 font-body text-body-md text-light-on-surface-variant font-mono">+91</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  inputMode="numeric"
                  placeholder="98254 11890"
                  autoComplete="tel-national"
                  disabled={sending || verifying}
                  className="w-full min-h-[52px] pl-[4.25rem] pr-gutter-lg py-gutter-md rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-mono text-mono-md tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary disabled:opacity-60"
                />
              </div>
              <span className="font-body text-body-md text-light-on-surface-variant">
                {otpSent ? `OTP sent via SMS to +91 ${phone.slice(0, 5)} ${phone.slice(5)}` : t('We send the OTP to this number.')}
              </span>
            </label>

            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface">{t('Enter')} {OTP_LENGTH}{t('-Digit OTP')}</span>
                <button
                  type="button"
                  onClick={requestOtp}
                  disabled={sending || verifying || resendIn > 0}
                  className="font-label text-label-md text-light-primary disabled:text-light-outline disabled:no-underline"
                >
                  {sending ? t('Sending…') : resendIn > 0 ? `Resend in ${resendIn}s` : otpSent ? t('Resend OTP') : t('Send OTP')}
                </button>
              </div>
              <div className="grid grid-cols-6 gap-gutter-md">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => { otpRefs.current[i] = el }}
                    type="text"
                    value={digit}
                    onChange={(e) => setDigit(i, e.target.value)}
                    onKeyDown={(e) => onOtpKey(i, e)}
                    inputMode="numeric"
                    autoComplete={i === 0 ? 'one-time-code' : 'off'}
                    maxLength={OTP_LENGTH}
                    aria-label={`OTP digit ${i + 1}`}
                    disabled={!otpSent || verifying}
                    className={`h-14 w-full text-center rounded-lg border-2 font-mono text-headline-md text-light-on-surface tabular-nums shadow-sm focus:outline-none disabled:opacity-60 ${digit ? 'bg-light-primary/5 border-light-primary' : otpSent ? 'bg-light-surface-container-lowest border-light-outline-variant focus:border-light-primary' : 'bg-light-surface-container-low border-light-surface-container-highest'}`}
                  />
                ))}
              </div>
            </div>

            {error && <p className="font-label text-label-md text-light-error">{error}</p>}
            {notice && !error && <p className="font-label text-label-md text-light-primary">{notice}</p>}

            {otpSent ? (
              <button
                type="button"
                onClick={verify}
                disabled={verifying || otp.join('').length !== OTP_LENGTH}
                className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)] inline-flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container disabled:opacity-50"
              >
                <span className="font-label text-label-lg">{verifying ? t('Verifying…') : t('Verify & Enter Studio')}</span>
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">check</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={requestOtp}
                disabled={sending}
                className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)] inline-flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container disabled:opacity-50"
              >
                <span className="font-label text-label-lg">{sending ? t('Sending OTP…') : t('Send OTP')}</span>
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">sms</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => { setView('email'); setError(''); setNotice('') }}
              className="text-center font-label text-label-md text-light-primary"
            >
              {t('Use email and password instead')}
            </button>
          </section>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-lg p-gutter-lg shadow-[0_4px_14px_-4px_rgba(0,0,0,0.04)] flex items-center gap-gutter-md">
            <img
              src="/mockup/auth/image_1.png"
              alt="Genie assistant"
              className="w-12 h-12 rounded-full object-cover border border-light-secondary-container shrink-0"
            />
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t('Your listings and drafts stay safely backed up to your phone number.')}
            </p>
          </div>
        </main>
      ) : (
        <EmailAuth next={next} onBack={() => setView('phone')} initialMode={initialMode} />
      )}

    </div>
  )
}

function EmailAuth({ next, onBack, initialMode = 'login' }: { next: string; onBack: () => void; initialMode?: 'login' | 'register' }) {
  const navigate = useNavigate()
  const t = useT()
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const isRegister = mode === 'register'

  const switchMode = (m: 'login' | 'register') => {
    setMode(m)
    setPassword('')
    setError('')
    setNotice('')
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setNotice('')
    const cleanEmail = email.trim().toLowerCase()
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError(t('Enter a valid email address.'))
      return
    }
    if (isRegister && password.length < 8) {
      setError(t('Use a password with at least 8 characters.'))
      return
    }
    if (!isRegister && !password) {
      setError(t('Enter your password.'))
      return
    }
    if (isRegister && !name.trim()) {
      setError(t('Enter your name.'))
      return
    }
    setLoading(true)
    try {
      if (isRegister) {
        const result = await signUp(cleanEmail, password, name.trim())
        if (result.needsConfirm) {
          setNotice(t('Check your email to confirm your account, then log in.'))
          switchMode('login')
          return
        }
      } else {
        await signIn(cleanEmail, password)
      }
      navigate(next, { replace: true })
    } catch (err: any) {
      setError(err?.message || t('Could not reach the server.'))
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full min-h-[52px] px-gutter-lg rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary'

  return (
    <main className="flex flex-col gap-gutter-xl">
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="font-display text-display-lg-mobile text-light-on-surface">
          {isRegister ? t('Create Account') : t('Sign In with Email')}
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          {t('Use your email address and password.')}
        </p>
      </div>

      <form onSubmit={submit} className="bg-light-surface-container-lowest border border-light-outline-variant/50 rounded-xl p-gutter-xl shadow-[0_8px_24px_-6px_rgba(0,84,84,0.08)] flex flex-col gap-gutter-md">
        <div className="grid grid-cols-2 gap-gutter-sm">
          <button type="button" onClick={() => switchMode('login')} className={`min-h-[44px] rounded-full font-label text-label-md border-2 ${!isRegister ? 'bg-light-primary text-light-on-primary border-light-primary' : 'bg-light-surface-container-lowest text-light-primary border-light-outline-variant'}`}>{t('Login')}</button>
          <button type="button" onClick={() => switchMode('register')} className={`min-h-[44px] rounded-full font-label text-label-md border-2 ${isRegister ? 'bg-light-primary text-light-on-primary border-light-primary' : 'bg-light-surface-container-lowest text-light-primary border-light-outline-variant'}`}>{t('Create Account')}</button>
        </div>
        {isRegister && (
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Your name')} autoComplete="name" className={inputClass} />
        )}
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder={t('you@example.com')} autoComplete="email" className={inputClass} />
        <div className="flex gap-gutter-sm">
          <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPassword ? 'text' : 'password'} placeholder={isRegister ? t('At least 8 characters') : t('Password')} autoComplete={isRegister ? 'new-password' : 'current-password'} className={inputClass} />
          <button type="button" onClick={() => setShowPassword((v) => !v)} className="w-14 min-h-[52px] rounded-lg border border-light-outline-variant bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant" aria-label={showPassword ? t('Hide password') : t('Show password')}>
            <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
          </button>
        </div>
        {error && <p className="font-label text-label-md text-light-error">{error}</p>}
        {notice && <p className="font-label text-label-md text-light-primary">{notice}</p>}
        <button type="submit" disabled={loading} className="w-full min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-[0_8px_20px_-4px_rgba(0,84,84,0.35)] inline-flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container disabled:opacity-60">
          {loading ? t('Please wait…') : isRegister ? t('Sign Up') : t('Login')}
        </button>
        <button type="button" onClick={onBack} className="text-center font-label text-label-md text-light-primary">
          {t('Back to phone sign in')}
        </button>
      </form>
    </main>
  )
}
