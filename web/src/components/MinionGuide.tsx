import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { askGuide, transcribeGuideVoice } from '../lib/api'
import { speakText } from '../lib/language'
import { useLang, useT } from '../lib/i18n'
import { getTip, getTour } from '../lib/minionI18n'
import { getRole } from '../lib/role'
import { useAuth } from '../lib/auth'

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
  const [recState, setRecState] = useState<'idle' | 'recording' | 'transcribing'>('idle')
  const panelRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  const { lang } = useLang()
  const t = useT()
  const { profile } = useAuth()
  const userName = profile?.name || ''
  const isBuyerPath = location.pathname === '/marketplace' || location.pathname.startsWith('/product/')
  const role = isBuyerPath ? 'buyer' : getRole() || 'seller'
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

  // On buyer pages, start with a short question when the panel opens.
  useEffect(() => {
    if (!open || !isBuyerPath) return
    setMsgs((m) => (m.length === 0 ? [{ role: 'minion', text: t('What product are you looking for?') }] : m))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isBuyerPath])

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

  const send = async (override?: string) => {
    const q = (override ?? input).trim()
    if (!q || busy || recState !== 'idle') return
    setInput('')
    setMsgs((m) => [...m, { role: 'user', text: q }])
    setBusy(true)
    try {
      const res = await askGuide(q, location.pathname, lang, role, undefined, userName || undefined)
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

  const finishVoice = async (blob: Blob) => {
    if (!blob.size) {
      setRecState('idle')
      return
    }
    setRecState('transcribing')
    try {
      const text = await transcribeGuideVoice(blob, lang)
      setRecState('idle')
      if (text) {
        await send(text)
      } else {
        const msg = t('Voice input is not available.')
        setMsgs((m) => [...m, { role: 'minion', text: msg }])
        say(msg)
      }
    } catch {
      setRecState('idle')
      const msg = t('Voice input is not available.')
      setMsgs((m) => [...m, { role: 'minion', text: msg }])
      say(msg)
    }
  }

  const startVoice = async () => {
    if (busy || recState !== 'idle') return
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        throw new Error('no mic')
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      chunksRef.current = []
      const rec = new MediaRecorder(stream)
      rec.ondataavailable = (e) => {
        if (e.data.size) chunksRef.current.push(e.data)
      }
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop())
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' })
        mediaRecorderRef.current = null
        void finishVoice(blob)
      }
      mediaRecorderRef.current = rec
      window.speechSynthesis?.cancel()
      setSpeaking(false)
      rec.start()
      setRecState('recording')
    } catch {
      setRecState('idle')
      const msg = t('Voice input is not available.')
      setMsgs((m) => [...m, { role: 'minion', text: msg }])
      say(msg)
    }
  }

  const stopVoice = () => {
    const rec = mediaRecorderRef.current
    if (rec && rec.state !== 'inactive') rec.stop()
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

  // Hide only on the language, welcome and login screens.
  if (location.pathname === '/' || location.pathname === '/welcome' || location.pathname === '/auth') return null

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
            <span>{t('Genie Guide')} {tourIndex !== null ? `(${t('Step')} ${tourIndex + 1}/${tourSteps.length})` : ''}</span>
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
            {recState === 'recording' ? (
              <div style={{ alignSelf: 'flex-start', fontSize: 12, color: '#888' }}>{t('Listening...')}</div>
            ) : busy || recState === 'transcribing' ? (
              <div style={{ alignSelf: 'flex-start', fontSize: 12, color: '#888' }}>{t('Genie is thinking...')}</div>
            ) : null}
          </div>

          {role !== 'buyer' && tourIndex === null && (
            <div style={{ padding: '0 8px 8px' }}>
              <button
                onClick={startTour}
                style={{ width: '100%', background: '#FD9839', color: '#181C1C', border: 'none', borderRadius: 8, padding: '8px', cursor: 'pointer', fontWeight: 700, fontSize: 13 }}
              >
                🎙 {t('Start guided tour')}
              </button>
            </div>
          )}

          <div style={{ display: 'flex', gap: 6, padding: 8, borderTop: '1px solid #eee' }}>
            <button
              type="button"
              onClick={() => (recState === 'recording' ? stopVoice() : void startVoice())}
              disabled={busy || recState === 'transcribing'}
              title={recState === 'recording' ? t('Stop recording') : t('Speak your question')}
              aria-label={recState === 'recording' ? t('Stop recording') : t('Speak your question')}
              style={{
                width: 38,
                height: 38,
                flexShrink: 0,
                borderRadius: '50%',
                border: recState === 'recording' ? '1px solid #BA1A1A' : '1px solid #005454',
                background: recState === 'recording' ? '#BA1A1A' : '#fff',
                color: recState === 'recording' ? '#fff' : '#005454',
                cursor: 'pointer',
                fontSize: 16,
                opacity: busy || recState === 'transcribing' ? 0.5 : 1,
              }}
            >
              {recState === 'recording' ? '⏹' : '🎤'}
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void send()}
              placeholder={role === 'buyer' ? t('Ask about products...') : t('Ask about selling...')}
              disabled={busy || recState !== 'idle'}
              style={{ flex: 1, minWidth: 0, padding: '8px 10px', borderRadius: 8, border: '1px solid #ddd', fontSize: 14 }}
            />
            <button
              onClick={() => void send()}
              disabled={busy || recState !== 'idle'}
              style={{ background: '#005454', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', cursor: 'pointer' }}
            >
              {t('Send')}
            </button>
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={t('Open Genie Guide')}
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
