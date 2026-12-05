import { useEffect, useRef, useState } from 'react'
import { buzz } from '../full/fx'
import { LevelUpBlast } from '../games/blast'
import { PlinkoBoard, W, type PlinkoHandle } from '../games/plinko-board'
import { Coin, Confetti, FreeLine, S, ScreenHeader, f, num } from '../ui'

// Nova Drop (Figma D1 to D3, D2b): five coins on the Low6 Plinko board. Tap the board for one coin or
// "Bulk reveal" for all. The buckets are fixed for the study: 10, 10, then Level up, then 30 and a miss on
// level 2, which makes 50 points like the other chance games.
// Level up, without a wheel spin in between: a LEVEL UP moment,
// then the board turns gold in front of the player, row by row, with bigger buckets.

type Step = { level: 1 | 2; slot: number; value: number | 'LVL' }
const STEPS: Step[] = [
  { level: 1, slot: 3, value: 10 },
  { level: 1, slot: 5, value: 10 },
  { level: 1, slot: 8, value: 'LVL' },
  { level: 2, slot: 3, value: 30 },
  { level: 2, slot: 4, value: 0 },
]

type Toast = { id: number; value: number }


export function Drop({ balance, onCollect }: { balance: number; onCollect: () => void }) {
  const board = useRef<PlinkoHandle>(null)
  const [level, setLevel] = useState<1 | 2>(1)
  const [dropped, setDropped] = useState(0)
  const [landed, setLanded] = useState(0)
  const [total, setTotal] = useState(0)
  const [hint, setHint] = useState(S.tapBoard)
  const [levelUp, setLevelUp] = useState(false)
  const [upgrading, setUpgrading] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)
  const levelRef = useRef<1 | 2>(1)
  const next = useRef(0)
  const waiting = useRef(0) // drops asked for that wait for level 2
  const inFlight = useRef<Step[]>([])
  const lastTick = useRef(0)
  const done = landed === STEPS.length

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 1200)
    return () => window.clearTimeout(timer)
  }, [toast])

  function release() {
    while (next.current < STEPS.length) {
      const step = STEPS[next.current]
      if (step.level > levelRef.current) return
      if (waiting.current <= 0) return
      waiting.current -= 1
      next.current += 1
      inFlight.current.push(step)
      board.current?.drop(step.slot)
      buzz(8)
      setDropped(next.current)
      if (waiting.current > 0) {
        // Bulk reveal: the next coin follows a moment later.
        window.setTimeout(release, 380)
        return
      }
    }
  }

  function dropOne() {
    if (levelUp || upgrading) return
    if (next.current + waiting.current >= STEPS.length) return
    waiting.current += 1
    release()
  }

  function bulk() {
    waiting.current = STEPS.length - next.current
    if (!levelUp && !upgrading) release()
  }

  function onPeg() {
    const now = performance.now()
    if (now - lastTick.current > 160) {
      lastTick.current = now
      buzz(4)
    }
  }

  function onLand() {
    const step = inFlight.current.shift()
    if (!step) return
    setLanded((value) => value + 1)
    if (step.value === 'LVL') {
      buzz([30, 40, 30, 40, 70])
      window.setTimeout(() => setLevelUp(true), 350)
      return
    }
    const value = step.value as number
    setTotal((sum) => sum + value)
    setToast({ id: performance.now(), value })
    if (value) buzz(20)
    if (step.level === 2 && next.current === STEPS.length && inFlight.current.length === 0) setHint(S.dropSum)
  }

  // Level 2: the board upgrades in front of the player, then the waiting coins carry on.
  function playLevel2() {
    setLevelUp(false)
    setUpgrading(true)
    levelRef.current = 2
    setLevel(2)
    setHint(S.level2)
    buzz([20, 30, 20])
    window.setTimeout(() => {
      setUpgrading(false)
      release()
    }, 1700)
  }

  const remaining = STEPS.length - dropped
  const gold = level === 2

  return (
    <div className="screen">
      <div className="hero-bg dim" style={{ height: 300 }} />
      <ScreenHeader label={S.gameOfTheDay} title="Nova Drop" balance={balance} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div className="glass" style={{ height: 44, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <span key={remaining} className="pop" style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent-gold)', fontVariantNumeric: 'tabular-nums' }}>{remaining}</span>
          <span className="t-label-s" style={{ letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>{S.remaining}</span>
        </div>
        <button className="glass-strong" onClick={bulk} disabled={remaining === 0} style={{ height: 44, borderRadius: 14, fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', opacity: remaining === 0 ? 0.4 : 1, border: '1px solid rgba(255,255,255,.14)' }}>{S.bulkReveal}</button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '12px 0 10px' }}>
        <span className="glass" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px 5px 6px', borderRadius: 999 }}>
          <Coin size={20} tone={gold ? 'gold' : 'cyan'} />
          <span key={total} className={total ? 'pop' : ''} style={{ fontSize: 14, fontWeight: 700, color: total ? 'var(--accent-gold)' : 'var(--text-secondary)' }}>{total ? f(S.plusPoints, { n: num(total) }) : `0 ${S.points}`}</span>
        </span>
        <span key={level} className="pop" style={{ background: gold ? 'linear-gradient(180deg,#ffe7a6,#f5c66b 55%,#c98d27)' : 'var(--accent-cyan)', color: gold ? '#2a1a02' : 'var(--cta-fg)', fontSize: 12, fontWeight: 800, letterSpacing: '0.06em', padding: '6px 12px', borderRadius: 999, boxShadow: gold ? '0 0 18px rgba(245,198,107,.55)' : undefined }}>{S.level} {level}</span>
      </div>

      <button onClick={dropOne} disabled={remaining === 0} aria-label={S.tapBoard} className={upgrading ? 'board-upgrade' : ''} style={{ position: 'relative', alignSelf: 'center', width: W + 24, maxWidth: '100%', padding: '12px 0', borderRadius: 26, border: `1.5px solid ${gold ? 'var(--accent-gold)' : 'var(--accent-blue)'}`, background: gold ? 'radial-gradient(90% 70% at 50% 0%, rgba(245,198,107,.22), rgba(14,10,4,.92) 70%)' : 'radial-gradient(90% 70% at 50% 0%, rgba(47,107,255,.22), rgba(6,10,18,.9) 70%)', boxShadow: `0 0 36px ${gold ? 'rgba(245,198,107,.35)' : 'rgba(47,107,255,.35)'}`, display: 'grid', placeItems: 'center', cursor: remaining ? 'pointer' : 'default', transition: 'border-color .6s, box-shadow .6s, background .6s', overflow: 'hidden' }}>
        <PlinkoBoard ref={board} level={level} lvlUpLabel={S.lvlUp} onPeg={onPeg} onLand={onLand} />
        {toast && (
          <span key={toast.id} className="drop-toast" style={{ borderColor: toast.value ? 'rgba(245,198,107,.6)' : 'rgba(255,255,255,.15)', color: toast.value ? '#fff4d6' : 'var(--text-secondary)' }}>
            {toast.value ? <><Coin size={18} tone="gold" /> <b style={{ color: 'var(--accent-gold)' }}>+{toast.value}</b></> : '0'}
          </span>
        )}
        {upgrading && <span className="drop-banner">{S.level2Banner}</span>}
      </button>

      <p className="t-body-s center" style={{ color: 'var(--text-secondary)', margin: '14px 0 0', minHeight: 40 }}>{hint}</p>

      <div className="bottom">
        {done ? <button className="cta pulse pop" onClick={onCollect}>{f(S.collectN, { n: 50 })}</button> : null}
        <FreeLine />
      </div>

      {levelUp && (
        <div className="fade-in screen-shake" style={{ position: 'fixed', inset: 0, zIndex: 60, background: 'radial-gradient(70% 50% at 50% 42%, rgba(60,44,10,.9), rgba(0,0,0,.95))', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, overflow: 'hidden' }}>
          <div className="white-out" />
          <LevelUpBlast />
          <Confetti pieces={40} />
          <div style={{ position: 'relative', zIndex: 2, width: 300, height: 220, display: 'grid', placeItems: 'center' }}>
            <div className="rays" style={{ inset: -120 }} />
            <div className="flash" style={{ inset: -60 }} />
            <div className="levelup-title">{S.levelUpTitle}</div>
          </div>
          <p className="t-body-l center pop" style={{ position: 'relative', zIndex: 2, margin: '4px 0 0', maxWidth: 300, animationDelay: '.25s' }}>{S.goldBoard}</p>
          <button className="cta pulse reward-in" style={{ position: 'relative', zIndex: 2, marginTop: 24, maxWidth: 340, background: 'linear-gradient(180deg,#ffe7a6,#f5c66b 55%,#c98d27)', color: '#2a1a02', animationDelay: '.45s' }} onClick={playLevel2}>{S.playLevel2}</button>
        </div>
      )}
    </div>
  )
}
