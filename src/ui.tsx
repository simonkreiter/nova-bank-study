import { useEffect, useRef, useState, type ReactNode } from 'react'
import { STRINGS, fill, formatNumber } from './i18n'
import { lang } from './study'

// The strings and number format for this visit's language.
export const S = STRINGS[lang]
export const num = (value: number) => formatNumber(lang, value)
export const f = fill
export const art = (name: string) => `${import.meta.env.BASE_URL}art/${name}`

// The Nova mark: a lower-case n with a cyan spark (Figma, Bausteine, Logo).
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" aria-label="Nova">
      <path d="M65 183V130M65 130V94M65 130C65 106 83 94 109 94C135 94 153 108 153 132V183" stroke="#fff" strokeWidth="30" strokeLinecap="round" fill="none" />
      <path d="M190 50C193 66 197 71 212 74C197 77 193 82 190 98C187 82 183 77 168 74C183 71 187 66 190 50Z" fill="var(--accent-cyan)" />
    </svg>
  )
}

// The Nova points coin (Figma component Nova/Coin): readable on dark, gold and cyan.
export function Coin({ size = 20, tone = 'cyan' }: { size?: number; tone?: 'cyan' | 'gold' }) {
  const id = useRef(`c${Math.random().toString(36).slice(2, 8)}`).current
  const stops = tone === 'gold' ? ['#fff4d6', '#f5c66b', '#b9811f'] : ['#E8FEFF', '#6FE6EF', '#1A86B8']
  const edge = tone === 'gold' ? '#6b4507' : '#0A3D55'
  const mark = tone === 'gold' ? '#5a3a06' : '#063A4F'
  return (
    <svg width={size} height={size * 1.05} viewBox="0 0 40 42" aria-hidden="true" style={{ flex: 'none' }}>
      <defs>
        <linearGradient id={id} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={stops[0]} />
          <stop offset="0.5" stopColor={stops[1]} />
          <stop offset="1" stopColor={stops[2]} />
        </linearGradient>
      </defs>
      <circle cx="20" cy="22" r="19" fill={edge} />
      <circle cx="20" cy="20" r="18" fill={`url(#${id})`} stroke="#fff" strokeOpacity="0.9" strokeWidth="1.2" />
      <circle cx="20" cy="20" r="13.5" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.2" />
      <path d="M15 26V19.5M15 19.5C15 16.5 17 15 20 15C23 15 25 16.6 25 19.6V26" stroke={mark} strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  )
}

// Line icons in the Figma style: 24 grid, 1.8 stroke, round ends.
const ICONS: Record<string, ReactNode> = {
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>,
  card: <><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="M3 10h18" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  spark: <><path d="M12 3.5c.6 3.6 1.9 4.9 5.5 5.5-3.6.6-4.9 1.9-5.5 5.5-.6-3.6-1.9-4.9-5.5-5.5 3.6-.6 4.9-1.9 5.5-5.5Z" /><path d="M18 14.5c.3 1.7.9 2.3 2.5 2.5-1.6.3-2.2.9-2.5 2.5-.3-1.6-.9-2.2-2.5-2.5 1.6-.2 2.2-.8 2.5-2.5Z" /><path d="M6.5 15.5c.25 1.3.7 1.75 2 2-1.3.25-1.75.7-2 2-.25-1.3-.7-1.75-2-2 1.3-.25 1.75-.7 2-2Z" /></>,
  bag: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></>,
  dots: <><circle cx="6" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="18" cy="12" r="1" /></>,
  home: <><path d="M4 11 12 4l8 7" /><path d="M6 9.5V20h12V9.5" /></>,
  arrow: <path d="M7 17 17 7M9 7h8v8" />,
  gift: <><rect x="4" y="9" width="16" height="11" rx="1.5" /><path d="M3 9h18M12 9v11" /><path d="M12 9c-2.5 0-4.5-1-4.5-2.7S9.5 4 12 9Zm0 0c2.5 0 4.5-1 4.5-2.7S14.5 4 12 9Z" /></>,
  user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.8-3.6 3.4-5.5 7-5.5s6.2 1.9 7 5.5" /></>,
  back: <path d="M19 12H5m6-6-6 6 6 6" />,
  bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16Z" /><path d="M10 20.5a2.2 2.2 0 0 0 4 0" /></>,
  wallet: <><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v4" /><rect x="4" y="9" width="16" height="10" rx="2" /><circle cx="16" cy="14" r="1" /></>,
  briefcase: <><rect x="3.5" y="7.5" width="17" height="12" rx="2" /><path d="M9 7.5V5.5h6v2M3.5 12.5h17" /></>,
  users: <><circle cx="9" cy="9" r="3" /><path d="M3.5 19c.6-3 2.7-4.5 5.5-4.5s4.9 1.5 5.5 4.5" /><path d="M15.5 6.3a3 3 0 0 1 0 5.4M17.5 14.8c1.6.6 2.6 2 3 4.2" /></>,
  flame: <path d="M12 21c-3.9 0-6.5-2.6-6.5-6.1 0-3.7 3-5.4 3.6-9.4 2.4 1.6 3.4 3.6 3.4 5.6 1-.6 1.8-1.7 2-3 2 1.9 4 4.4 4 6.8 0 3.5-2.6 6.1-6.5 6.1Z" />,
  trophy: <><path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" /><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7" /></>,
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  info: <><circle cx="12" cy="12" r="8.5" /><path d="M9.8 9.5a2.3 2.3 0 0 1 4.4.8c0 1.6-2.2 1.9-2.2 3.4M12 16.6v.1" /></>,
  x: <path d="M6 6l12 12M18 6 6 18" />,
}

export function Icon({ name, size = 22, color = 'currentColor', stroke = 1.8 }: { name: keyof typeof ICONS | string; size?: number; color?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}>
      {ICONS[name]}
    </svg>
  )
}

// The avatar from the Figma home: initials in a dark disc with a cyan to blue ring and a status dot.
export function Avatar() {
  return (
    <div style={{ position: 'relative', width: 42, height: 42, borderRadius: 999, padding: 2, background: 'conic-gradient(from 200deg, var(--accent-cyan), var(--accent-blue), var(--accent-cyan))' }}>
      <div style={{ width: '100%', height: '100%', borderRadius: 999, background: '#0d1520', display: 'grid', placeItems: 'center', fontSize: 14, fontWeight: 600 }}>LK</div>
      <span style={{ position: 'absolute', top: 0, right: 0, width: 10, height: 10, borderRadius: 999, background: '#fff', border: '2px solid #000' }} />
    </div>
  )
}

// Counts a number up to its new value, as the Figma motion spec does for credited points.
export function useCountUp(target: number, ms = 900) {
  const [value, setValue] = useState(target)
  const from = useRef(target)
  useEffect(() => {
    const start = performance.now()
    const origin = from.current
    if (origin === target) return
    let frame = 0
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / ms)
      const eased = 1 - Math.pow(1 - k, 3)
      setValue(Math.round(origin + (target - origin) * eased))
      if (k < 1) frame = requestAnimationFrame(step)
      else from.current = target
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, ms])
  return value
}

export function BalanceChip({ value }: { value: number }) {
  const shown = useCountUp(value)
  return (
    <div data-balance className="glass-strong" style={{ display: 'flex', alignItems: 'center', gap: 6, height: 40, padding: '0 14px 0 8px', borderRadius: 999 }}>
      <Coin size={24} />
      <span style={{ fontSize: 16, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{num(shown)}</span>
    </div>
  )
}

// The header of every inner screen: a back button (locked in the study), a small label, a title and the balance.
export function ScreenHeader({ label, title, balance, onBack }: { label: string; title: string; balance: number; onBack?: () => void }) {
  return (
    <header style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0 16px' }}>
      <button className="glass-strong" aria-label={S.back} onClick={onBack} disabled={!onBack} style={{ width: 40, height: 40, borderRadius: 999, display: 'grid', placeItems: 'center', opacity: onBack ? 1 : 0.9 }}>
        <Icon name="back" size={20} />
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="t-label-s muted">{label}</div>
        <div className="t-title-m" style={{ marginTop: 1 }}>{title}</div>
      </div>
      <BalanceChip value={balance} />
    </header>
  )
}

// A short confetti burst in the Nova colours, for wins and claims.
export function Confetti({ pieces = 36 }: { pieces?: number }) {
  const colours = ['#57eaee', '#2f6bff', '#f5c66b', '#c6f36b', '#ffffff']
  const items = useRef(
    Array.from({ length: pieces }, (_, index) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.9,
      duration: 2.2 + Math.random() * 1.6,
      colour: colours[index % colours.length],
      rotate: Math.random() * 360,
      scale: 0.6 + Math.random() * 0.7,
    }))
  ).current
  return (
    <div className="confetti" aria-hidden="true">
      {items.map((item, index) => (
        <i key={index} style={{ left: `${item.left}%`, background: item.colour, animationDelay: `${item.delay}s`, animationDuration: `${item.duration}s`, transform: `rotate(${item.rotate}deg) scale(${item.scale})`, animationIterationCount: 1, animationFillMode: 'forwards' }} />
      ))}
    </div>
  )
}

// The free-to-play line at the foot of every game screen.
export function FreeLine({ text = S.free }: { text?: string }) {
  return <p className="free">{text}</p>
}

export function Coach({ children, style }: { children: ReactNode; style?: React.CSSProperties }) {
  return <div className="coach" role="status" style={style}>{children}</div>
}
