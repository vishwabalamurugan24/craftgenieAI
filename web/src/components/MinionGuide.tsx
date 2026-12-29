import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { askGuide } from '../lib/api'
import { speakText } from '../lib/language'
import { useLang, useT } from '../lib/i18n'
import { getTip, getTour } from '../lib/minionI18n'
import { getRole } from '../lib/role'

type Msg = { role: 'user' | 'minion'; text: string }

function MinionAvatar({ size = 48, speaking = false }: { size?: number; speaking?: boolean }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'linear-gradient(180deg,#FFE234 0%,#FFC90E 100%)',
        position: 'relative',
        boxShadow: '0 4px 12px rgba(0,0,0,.18)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        animation: speaking ? 'minion-bob 0.6s ease-in-out infinite' : 'none',
      }}
    >
      <style>{`@keyframes minion-bob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }`}</style>
      <div
        style={{
          position: 'absolute',
          top: size * 0.22,
          left: size * 0.18,
          right: size * 0.18,
          height: size * 0.28,
          background: '#3a3a3a',
          borderRadius: size * 0.14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          padding: '0 4px',
        }}
      >
        <div style={{ width: size * 0.22, height: size * 0.22, borderRadius: '50%', background: '#fff', border: '2px solid #888' }} />
        <div style={{ width: size * 0.22, height: size * 0.22, borderRadius: '50%', background: '#fff', border: '2px solid #888' }} />
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: size * 0.22,
          width: size * 0.34,
          height: size * 0.12,
          borderBottom: '3px solid #7a5a00',
          borderRadius: '0 0 20px 20px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: size * 0.28,
          background: '#2b6cb0',
          borderRadius: `0 0 ${size / 2}px ${size / 2}px`,
          opacity: 0.85,
        }}
      />
    </div>
  )
}

export default function MinionGuide() {
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [voiceOn, setVoiceOn] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  const [tourIndex, setTourIndex] = useState<number | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const { lang } = useLang()
  const t = useT()
  const tip = getTip(lang, location.pathname)
  const tourSteps = getTour(lang)

  const say = (text: string) => {
    if (voiceOn) {
      setSpeaking(true)
      speakText(text)
      // Stop bobbing after a rough estimate.
      const ms = Math.min(12000, Math.max(2000, text.length * 60))
      window.setTimeout(() => setSpeaking(false), ms)
    }
  }

  const lastTipPath = useRef('')
  const guidePaths = ['/home', '/snap', '/speak', '/price', '/review', '/publish', '/my-products']
  useEffect(() => {
    if (!tip) return
    if (!guidePaths.includes(location.pathname)) return
    if (lastTipPath.current === location.pathname) return
    lastTipPath.current = location.pathname
    setMsgs([{ role: 'minion', text: tip }])
    say(tip)
  }, [location.pathname, tip])

  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [msgs, busy])

  // Auto-speak tour step when it changes.
  useEffect(() => {
    if (tourIndex === null) return
    const step = tourSteps[tourIndex]
    if (!step) return
    if (location.pathname !== step.path) navigate(step.path)
    const text = `${step.title}. ${step.text}`
    setMsgs((m) => [...m, { role: 'minion', text }])
    say(text)
  }, [tourIndex])

  const send = async () => {
    const q = input.trim()
    if (!q || busy) return
    setInput('')
    setMsgs((m) => [...m, { role: 'user', text: q }])
    setBusy(true)
    try {
      const res = await askGuide(q, location.pathname, lang)
      setMsgs((m) => [...m, { role: 'minion', text: res.answer }])
      say(res.answer)
    } catch (e: any) {
      const msg = e?.message || t('Hmm, I could not answer. Try again.')
      setMsgs((m) => [...m, { role: 'minion', text: msg }])
      say(msg)
    } finally {
      setBusy(false)
    }
  }

  const startTour = () => {
    setTourIndex(0)
    if (!open) setOpen(true)
  }

  const nextStep = () => {
    if (tourIndex === null) return
    if (tourIndex + 1 >= tourSteps.length) {
      setTourIndex(null)
      const msg = t('Tour complete! You are ready to sell. Ask me anything.')
      setMsgs((m) => [...m, { role: 'minion', text: msg }])
      say(msg)
      return
    }
    setTourIndex(tourIndex + 1)
  }

  const endTour = () => {
    setTourIndex(null)
    window.speechSynthesis?.cancel()
    setSpeaking(false)
  }

  const toggleVoice = () => {
    setVoiceOn((v) => {
      if (v) window.speechSynthesis?.cancel()
      return !v
    })
  }

  if (getRole() !== 'seller') return null

  return (
    <>
      {open && (
        <div
          ref={panelRef}
          style={{
            position: 'fixed',
            bottom: 88,
            right: 16,
            width: 340,
            maxWidth: 'calc(100vw - 32px)',
            background: '#fff',
            borderRadius: 16,
            boxShadow: '0 8px 32px rgba(0,0,0,.2)',
            zIndex: 60,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '10px 14px',
              background: '#FFE234',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontWeight: 700,
            }}
          >
            <MinionAvatar size={32} speaking={speaking} />
            <span>{t('Minion Guide')} {tourIndex !== null ? `(${t('Step')} ${tourIndex + 1}/${tourSteps.length})` : ''}</span>
            <button
              onClick={toggleVoice}
              title={voiceOn ? t('Mute voice') : t('Enable voice')}
              style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer' }}
            >
              {voiceOn ? '🔊' : '🔇'}
            </button>
            <button
              onClick={() => setOpen(false)}
              style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer' }}
            >
              ×
            </button>
          </div>

          {tourIndex !== null && (
            <div style={{ padding: '8px 12px', background: '#FFF7E0', borderBottom: '1px solid #f0e6c8', fontSize: 13 }}>
              <strong>{tourSteps[tourIndex].title}</strong>
              <div style={{ marginTop: 4 }}>{tourSteps[tourIndex].text}</div>
              <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                <button
                  onClick={nextStep}
                  style={{ background: '#005454', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontSize: 13 }}
                >
                  {tourIndex + 1 >= tourSteps.length ? t('Finish') : t('Next step')}
                </button>
                <button
                  onClick={endTour}
                  style={{ background: '#eee', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontSize: 13 }}
                >
                  {t('End tour')}
                </button>
              </div>
            </div>
          )}

          <div ref={listRef} style={{ padding: 12, height: 240, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {msgs.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  background: m.role === 'user' ? '#005454' : '#F7FAF9',
                  color: m.role === 'user' ? '#fff' : '#181C1C',
                  padding: '8px 10px',
                  borderRadius: 12,
                  maxWidth: '85%',
                  fontSize: 14,
                }}
              >
                {m.text}
              </div>
            ))}
            {busy && <div style={{ alignSelf: 'flex-start', fontSize: 12, color: '#888' }}>Minion is thinking...</div>}
          </div>

          {tourIndex === null && (
            <div style={{ padding: '0 8px 8px' }}>
              <button
                onClick={startTour}
                style={{ width: '100%', background: '#FD9839', color: '#181C1C', border: 'none', borderRadius: 8, padding: '8px', cursor: 'pointer', fontWeight: 700, fontSize: 13 }}
              >
                🎙 Start guided tour
              </button>
            </div>
          )}

          <div style={{ display: 'flex', gap: 6, padding: 8, borderTop: '1px solid #eee' }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Ask about selling..."
              style={{ flex: 1, padding: '8px 10px', borderRadius: 8, border: '1px solid #ddd', fontSize: 14 }}
            />
            <button
              onClick={send}
              disabled={busy}
              style={{ background: '#005454', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', cursor: 'pointer' }}
            >
              {t('Send')}
            </button>
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={t('Open Minion Guide')}
        style={{
          position: 'fixed',
          bottom: 24,
          right: 16,
          width: 60,
          height: 60,
          borderRadius: '50%',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          zIndex: 60,
          padding: 0,
        }}
      >
        <MinionAvatar size={60} speaking={speaking} />
      </button>
    </>
  )
}
