import { useEffect, useState } from 'react'
import { Coin, Confetti, art, num } from '../ui'
import { T } from './strings'

// Coins fly from the tapped button into the balance chip (anything marked data-balance).
export function flyCoins(from: Element | null, count = 7) {
  const target = document.querySelector('[data-balance]')
  if (!from || !target) return
  const a = from.getBoundingClientRect()
  const b = target.getBoundingClientRect()
  const sx = a.left + a.width / 2
  const sy = a.top + a.height / 2
  const dx = b.left + 20 - sx
  const dy = b.top + b.height / 2 - sy
  for (let index = 0; index < count; index++) {
    const coin = document.createElement('div')
    coin.className = 'fly-coin'
    coin.style.left = `${sx - 12}px`
    coin.style.top = `${sy - 12}px`
    coin.style.backgroundImage = `url(${art('nova-coin-3d.webp')})`
    document.body.appendChild(coin)
    const spreadX = (Math.random() - 0.5) * 110
    const spreadY = -40 - Math.random() * 60
    const animation = coin.animate(
      [
        { transform: 'translate(0,0) scale(.4)', opacity: 0 },
        { transform: `translate(${spreadX}px,${spreadY}px) scale(1.15)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${dx}px,${dy}px) scale(.55)`, opacity: 0.9 },
      ],
      { duration: 720 + index * 60, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' },
    )
    animation.onfinish = () => {
      coin.remove()
      target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 260 })
    }
  }
}

// A short vibration on phones that support it (Android); silent elsewhere.
export const buzz = (pattern: number | number[]) => { try { if (navigator.userActivation?.hasBeenActive ?? true) navigator.vibrate?.(pattern) } catch { /* not supported */ } }

export function useNow(step = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), step)
    return () => window.clearInterval(timer)
  }, [step])
  return now
}

// The weekly draw: next Sunday at 20:00, local time.
export function nextDraw(now: number) {
  const target = new Date(now)
  target.setDate(target.getDate() + ((7 - target.getDay()) % 7))
  target.setHours(20, 0, 0, 0)
  if (target.getTime() <= now) target.setDate(target.getDate() + 7)
  return target.getTime()
}

export function nextMidnight(now: number) {
  const target = new Date(now)
  target.setHours(24, 0, 0, 0)
  return target.getTime()
}

export function split(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return { d: Math.floor(total / 86400), h: Math.floor((total % 86400) / 3600), m: Math.floor((total % 3600) / 60), s: total % 60 }
}

export const pad = (value: number) => String(value).padStart(2, '0')

export function clock(ms: number) {
  const { d, h, m, s } = split(ms)
  return `${d * 24 + h}:${pad(m)}:${pad(s)}`
}

// Countdown in four glass boxes: days, hours, minutes, seconds.
export function Countdown({ to, now, small }: { to: number; now: number; small?: boolean }) {
  const parts = split(to - now)
  const boxes: [number, string][] = [[parts.d, T.days], [parts.h, T.hrs], [parts.m, T.min], [parts.s, T.sec]]
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: small ? 6 : 8 }}>
      {boxes.map(([value, label]) => (
        <div key={label} className="glass" style={{ borderRadius: small ? 10 : 14, padding: small ? '6px 0' : '10px 0', textAlign: 'center' }}>
          <div key={value} className="tick" style={{ fontSize: small ? 17 : 24, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{pad(value)}</div>
          <div className="t-label-s faint" style={{ fontSize: 10, marginTop: 1 }}>{label}</div>
        </div>
      ))}
    </div>
  )
}

// The daily chest: shake on tap, burst open, show what is inside.
export function ChestModal({ onCollect }: { onCollect: (button: Element) => void }) {
  const [stage, setStage] = useState<'closed' | 'shaking' | 'open'>('closed')
  function tap() {
    if (stage !== 'closed') return
    setStage('shaking')
    buzz([12, 60, 12, 60, 12, 60, 18])
    window.setTimeout(() => {
      setStage('open')
      buzz([40, 30, 80])
    }, 1100)
  }
  return (
    <div className="fade-in" onClick={stage === 'closed' ? tap : undefined} style={{ position: 'fixed', inset: 0, zIndex: 60, background: 'radial-gradient(70% 50% at 50% 40%, rgba(20,40,70,.92), rgba(0,0,0,.96))', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, overflow: 'hidden' }}>
      {stage === 'open' && <Confetti pieces={48} />}
      <div className="t-label muted">{T.chestTitle}</div>
      <div style={{ position: 'relative', width: 280, height: 280, marginTop: 10, display: 'grid', placeItems: 'center' }}>
        {stage === 'open' && <div className="rays" />}
        {stage === 'open' && <div className="flash" />}
        {stage === 'shaking' && <div className="chest-glow" />}
        <button aria-label={T.openChest} className="drop-in" style={{ position: 'relative', width: 240, height: 240 }}>
          <img key={stage === 'open' ? 'open' : 'closed'} className={`art ${stage === 'shaking' ? 'shake' : stage === 'open' ? 'pop' : 'shake-soft'}`} src={art(stage === 'open' ? 'art-jackpot.webp' : 'ic-chest-closed.webp')} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </button>
      </div>
      {stage !== 'open' ? (
        <p className="t-body-l center" style={{ marginTop: 16, opacity: stage === 'shaking' ? 0.4 : 1 }}>{T.tapToOpen}</p>
      ) : (
        <div className="center pop" style={{ marginTop: 8, width: '100%', maxWidth: 340 }}>
          <div className="t-label muted">{T.youGot}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
            <div className="reward-in" style={{ background: 'rgba(255,255,255,.07)', border: '1px solid rgba(255,255,255,.12)', borderRadius: 18, padding: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, animationDelay: '.25s' }}>
              <Coin size={34} />
              <span className="t-body-l">+{num(50)} {T.pointsShort}</span>
            </div>
            <div className="reward-in" style={{ background: 'rgba(255,255,255,.07)', border: '1px solid rgba(255,255,255,.12)', borderRadius: 18, padding: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, animationDelay: '.45s' }}>
              <img className="art" src={art('ic-ticket.webp')} alt="" style={{ width: 40, height: 36, objectFit: 'contain' }} />
              <span className="t-body-l">{T.ticketItem}</span>
            </div>
          </div>
          <button className="cta pulse reward-in" style={{ marginTop: 20, animationDelay: '.7s' }} onClick={(event) => { buzz(15); onCollect(event.currentTarget) }}>{T.collect}</button>
        </div>
      )}
    </div>
  )
}

export type Ticket = { id: string; revealed: boolean }

// A jackpot ticket that flips over to show its number.
export function TicketCard({ ticket, onReveal }: { ticket: Ticket; onReveal: () => void }) {
  return (
    <button className={`flip ${ticket.revealed ? 'flipped' : ''}`} onClick={ticket.revealed ? undefined : () => { buzz([10, 40, 25]); onReveal() }} disabled={ticket.revealed} style={{ width: '100%', height: 92 }}>
      <div className="flip-inner">
        <div className="flip-face glass pulse-gold" style={{ borderRadius: 18, display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px', borderColor: 'rgba(245,198,107,.5)' }}>
          <img className="art float" src={art('ic-ticket.webp')} alt="" style={{ width: 70, height: 70, objectFit: 'contain' }} />
          <div style={{ textAlign: 'left' }}>
            <div className="t-label" style={{ color: 'var(--accent-gold)' }}>{T.newTicket}</div>
            <div className="t-body-l">{T.tapReveal}</div>
          </div>
        </div>
        <div className={`flip-face flip-back ${ticket.revealed ? 'shine glint' : ''}`} style={{ borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px', background: 'linear-gradient(120deg,#ffe8a8,#f5c66b 45%,#c98d27)', color: '#2a1a02', boxShadow: '0 10px 30px rgba(245,198,107,.25)' }}>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.7 }}>{T.ticketNo}</div>
            <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: '0.04em', fontVariantNumeric: 'tabular-nums' }}>{ticket.id}</div>
          </div>
          <div style={{ textAlign: 'right', fontSize: 12, fontWeight: 600, maxWidth: 120 }}>{T.inDraw}</div>
        </div>
      </div>
    </button>
  )
}
