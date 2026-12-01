import { useEffect, useState } from 'react'
import { Coin, FreeLine, S, ScreenHeader, f } from '../ui'

// Nova Spin (Figma S1 to S3, wheel component "Nova wheel"). The landing maths is the Low6 hub wheel
// (Low6 reward games, wheel): equal wedges drawn clockwise from the pointer, six full turns,
// resting inside the wedge but never on a line. In the study the wheel always lands on 50 (wedge 0),
// the fixed outcome the questionnaire explains at the end.

export const SPIN_MS = 5500
const FULL_TURNS = 6
const MAX_OFFSET = 0.35

export function landingRotation(index: number, count: number, offset = 0, turns = 0) {
  const wedge = 360 / count
  const within = Math.max(-1, Math.min(1, offset)) * MAX_OFFSET
  const rest = -(index + 0.5 + within) * wedge
  return turns * 360 + (((rest % 360) + 360) % 360)
}

type Wedge = { value: string; fill: string; ink: string }
const CYAN = 'url(#w-cyan)'
const BLUE = 'url(#w-blue)'
const DARK = 'url(#w-dark)'
const GOLD = 'url(#w-gold)'
const WEDGES: Wedge[] = [
  { value: '50', fill: CYAN, ink: '#0a1418' },
  { value: '500', fill: GOLD, ink: '#2a1a02' },
  { value: 'next', fill: DARK, ink: '#ffffff' },
  { value: '20', fill: BLUE, ink: '#ffffff' },
  { value: '100', fill: CYAN, ink: '#0a1418' },
  { value: 'next', fill: DARK, ink: '#ffffff' },
  { value: '50', fill: BLUE, ink: '#ffffff' },
  { value: '20', fill: CYAN, ink: '#0a1418' },
]
const WIN = 0

const C = 170
const point = (radius: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180
  return [C + radius * Math.sin(a), C - radius * Math.cos(a)]
}
function wedgePath(index: number, radius: number) {
  const span = 360 / WEDGES.length
  const [x1, y1] = point(radius, index * span)
  const [x2, y2] = point(radius, (index + 1) * span)
  return `M${C} ${C} L${x1} ${y1} A${radius} ${radius} 0 0 1 ${x2} ${y2} Z`
}

type Phase = 'ready' | 'spinning' | 'landed'

export function Spin({ balance, onCollect }: { balance: number; onCollect: () => void }) {
  const [phase, setPhase] = useState<Phase>('ready')
  const [rotation, setRotation] = useState(landingRotation(WIN, WEDGES.length))
  const [tick, setTick] = useState(0)

  // The rim lights chase while the wheel turns and blink slowly at rest.
  useEffect(() => {
    const timer = window.setInterval(() => setTick((value) => value + 1), phase === 'spinning' ? 110 : 600)
    return () => window.clearInterval(timer)
  }, [phase])

  function spin() {
    if (phase !== 'ready') return
    setPhase('spinning')
    setRotation(landingRotation(WIN, WEDGES.length, Math.random() * 1.6 - 0.8, FULL_TURNS))
    window.setTimeout(() => setPhase('landed'), SPIN_MS + 150)
  }

  const lights = 16
  return (
    <div className="screen">
      <div className="hero-bg dim" />
      <ScreenHeader label={S.gameOfTheDay} title="Nova Spin" balance={balance} />

      <div className="center" style={{ marginTop: 6 }}>
        <span className="glass-strong t-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 999, color: phase === 'landed' ? 'var(--accent-gold)' : 'var(--accent-cyan)' }}>
          {phase === 'landed' && <Coin size={16} tone="gold" />}
          {phase === 'ready' ? S.freeSpin : phase === 'spinning' ? S.goodLuck : f(S.plusPoints, { n: 50 })}
        </span>
      </div>

      <div style={{ position: 'relative', width: 340, maxWidth: '100%', aspectRatio: '1', margin: '22px auto 0' }}>
        <svg viewBox="0 0 340 340" width="100%" height="100%" style={{ overflow: 'visible' }} role="img" aria-label="Nova Spin">
          <defs>
            <radialGradient id="w-cyan" cx="50%" cy="50%" r="50%"><stop offset="0.3" stopColor="#c9fbfd" /><stop offset="1" stopColor="#57d6e0" /></radialGradient>
            <radialGradient id="w-blue" cx="50%" cy="50%" r="50%"><stop offset="0.3" stopColor="#3f7dff" /><stop offset="1" stopColor="#1638b8" /></radialGradient>
            <radialGradient id="w-dark" cx="50%" cy="50%" r="50%"><stop offset="0.3" stopColor="#1c2530" /><stop offset="1" stopColor="#0a0f16" /></radialGradient>
            <radialGradient id="w-gold" cx="50%" cy="50%" r="50%"><stop offset="0.3" stopColor="#ffe6a8" /><stop offset="1" stopColor="#e0a944" /></radialGradient>
            <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff1c4" /><stop offset="0.3" stopColor="#e9b54e" /><stop offset="0.55" stopColor="#8a5a12" /><stop offset="0.8" stopColor="#f1c665" /><stop offset="1" stopColor="#7a4c0c" /></linearGradient>
            <linearGradient id="pin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff0bd" /><stop offset="0.6" stopColor="#e3a83c" /><stop offset="1" stopColor="#8a5a12" /></linearGradient>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" /></filter>
          </defs>

          {/* Soft halo behind the wheel */}
          <circle cx={C} cy={C} r="172" fill="none" stroke="rgba(245,198,107,.25)" strokeWidth="10" filter="url(#glow)" />
          {/* Rim: gold band with depth */}
          <circle cx={C} cy={C} r="168" fill="url(#rim)" />
          <circle cx={C} cy={C} r="152" fill="#0a0f16" />
          <circle cx={C} cy={C} r="166" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="1" />
          <circle cx={C} cy={C} r="153" fill="none" stroke="rgba(0,0,0,.5)" strokeWidth="2" />

          {/* Turning part */}
          <g style={{ transformOrigin: `${C}px ${C}px`, transform: `rotate(${rotation}deg)`, transition: phase === 'spinning' ? `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.7, 0.12, 1)` : 'none' }}>
            {WEDGES.map((wedge, index) => (
              <path key={index} d={wedgePath(index, 150)} fill={wedge.fill} stroke="rgba(0,0,0,.35)" strokeWidth="1.2" />
            ))}
            {WEDGES.map((wedge, index) => {
              const mid = (index + 0.5) * (360 / WEDGES.length)
              const won = phase === 'landed' && index === WIN
              return (
                <g key={`t${index}`} transform={`rotate(${mid} ${C} ${C})`}>
                  {won && <path d={wedgePath(0, 150)} transform={`rotate(${-22.5} ${C} ${C})`} fill="rgba(255,255,255,.28)" className="win-wedge" />}
                  {wedge.value === 'next' ? (
                    <text x={C} y={C - 104} textAnchor="middle" fill={wedge.ink} style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.02em' }}>
                      <tspan x={C} dy="0">{S.nextTime[0]}</tspan>
                      <tspan x={C} dy="13">{S.nextTime[1]}</tspan>
                    </text>
                  ) : (
                    <>
                      <text x={C} y={C - 100} textAnchor="middle" fill={wedge.ink} style={{ fontSize: wedge.value.length > 2 ? 26 : 30, fontWeight: 800, letterSpacing: '-0.02em' }}>{wedge.value}</text>
                      <text x={C} y={C - 86} textAnchor="middle" fill={wedge.ink} opacity="0.75" style={{ fontSize: 8.5, fontWeight: 700, letterSpacing: '0.06em' }}>{S.wheelPts}</text>
                    </>
                  )}
                </g>
              )
            })}
          </g>

          {/* Rim lights */}
          {Array.from({ length: lights }, (_, index) => {
            const [x, y] = point(160, index * (360 / lights) + 11.25)
            const on = phase === 'spinning' ? (index + tick) % 4 === 0 : (index + tick) % 2 === 0
            const cyan = index % 2 === 0
            return (
              <g key={`l${index}`}>
                <circle cx={x} cy={y} r={on ? 6 : 4} fill={cyan ? 'rgba(87,234,238,.55)' : 'rgba(255,255,255,.5)'} filter="url(#glow)" opacity={on ? 0.9 : 0.25} />
                <circle cx={x} cy={y} r="2.6" fill={cyan ? '#9ff7fb' : '#ffffff'} opacity={on ? 1 : 0.55} />
              </g>
            )
          })}

          {/* Hub */}
          <circle cx={C} cy={C} r="30" fill="url(#rim)" />
          <circle cx={C} cy={C} r="24" fill="#0a0f16" />
          <foreignObject x={C - 19} y={C - 20} width="38" height="40">
            <div style={{ display: 'grid', placeItems: 'center', width: 38, height: 40 }}><Coin size={36} /></div>
          </foreignObject>

          {/* Pointer */}
          <path d={`M${C - 20} 2 L${C + 20} 2 L${C} 40 Z`} fill="url(#pin)" stroke="#6b4507" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx={C} cy="12" r="3" fill="#fff6d8" />
        </svg>
      </div>

      <div className="center" style={{ marginTop: 22, minHeight: 44 }}>
        {phase === 'landed' ? (
          <p className="t-body-l pop" style={{ margin: 0 }}>{S.landedOn}</p>
        ) : (
          <p className="t-body-s muted" style={{ margin: 0 }}>{S.spinPool}<br />{S.spinNoPoints}</p>
        )}
      </div>

      <div className="bottom">
        {phase === 'landed' ? (
          <button className="cta pulse" onClick={onCollect}>{f(S.collectN, { n: 50 })}</button>
        ) : (
          <button className={`cta ${phase === 'ready' ? 'pulse' : ''}`} onClick={spin} disabled={phase !== 'ready'}>{phase === 'ready' ? S.spinWheel : S.spinning}</button>
        )}
        <FreeLine />
      </div>
    </div>
  )
}
