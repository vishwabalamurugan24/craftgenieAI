import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { askGuide } from '../lib/api'

type Msg = { role: 'user' | 'minion'; text: string }

const PAGE_TIPS: Record<string, string> = {
  '/home': 'Hi! Tap "Snap a Photo" to start listing your craft.',
  '/snap': 'Tip: use good light and a plain background. I can clean the photo for you.',
  '/speak': 'Speak about material, size and how you made it. I will write the description.',
  '/price': 'Enter material cost and hours. I will suggest a fair price.',
  '/review': 'Check the description and price, then publish.',
  '/publish': 'Add a title and publish. Your craft goes live in the shop.',
  '/my-products': 'Tap a product to see it. These are your listings.',
  '/orders': 'Here are your orders and sold crafts.',
  '/marketplace': 'Browse crafts from other artisans.',
}

function MinionAvatar({ size = 48 }: { size?: number }) {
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
      }}
    >
      {/* goggles */}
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
        <div
          style={{
            width: size * 0.22,
            height: size * 0.22,
            borderRadius: '50%',
            background: '#fff',
            border: '2px solid #888',
          }}
        />
        <div
          style={{
            width: size * 0.22,
            height: size * 0.22,
            borderRadius: '50%',
            background: '#fff',
            border: '2px solid #888',
          }}
        />
      </div>
      {/* smile */}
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
      {/* overalls strap hint */}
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
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  const tip = PAGE_TIPS[location.pathname]

  useEffect(() => {
    if (open && msgs.length === 0 && tip) {
      setMsgs([{ role: 'minion', text: tip }])
    }
  }, [open, location.pathname])

  const send = async () => {
    const q = input.trim()
    if (!q || busy) return
    setInput('')
    setMsgs((m) => [...m, { role: 'user', text: q }])
    setBusy(true)
    try {
      const res = await askGuide(q, location.pathname, 'en')
      setMsgs((m) => [...m, { role: 'minion', text: res.answer }])
    } catch (e: any) {
      setMsgs((m) => [...m, { role: 'minion', text: e?.message || 'Hmm, I could not answer. Try again.' }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {open && (
        <div
          ref={panelRef}
          style={{
            position: 'fixed',
            bottom: 88,
            right: 16,
            width: 320,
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
            <MinionAvatar size={32} />
            <span>Minion Guide</span>
            <button
              onClick={() => setOpen(false)}
              style={{ marginLeft: 'auto', background: 'none', border: 'none', fontSize: 18, cursor: 'pointer' }}
            >
              ×
            </button>
          </div>
          <div style={{ padding: 12, height: 260, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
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
              Send
            </button>
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Minion Guide"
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
        <MinionAvatar size={60} />
      </button>
    </>
  )
}
