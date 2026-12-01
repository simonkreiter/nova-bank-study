import { useRef, useState } from 'react'
import { PlinkoBoard, W, type PlinkoHandle } from '../games/plinko-board'
import { Coin, FreeLine, S, ScreenHeader, f, num } from '../ui'

// Nova Drop (Figma D1 to D3, D2b): five coins on the Low6 Plinko board. Tap the board for one coin or
// "Bulk reveal" for all. The buckets are fixed for the study: 10, 10, then Level up, then 30 and a miss on
// level 2, which makes 50 points like the other chance games.

type Step = { level: 1 | 2; slot: number; value: number | 'LVL' }
const STEPS: Step[] = [
  { level: 1, slot: 3, value: 10 },
  { level: 1, slot: 5, value: 10 },
  { level: 1, slot: 8, value: 'LVL' },
  { level: 2, slot: 3, value: 30 },
  { level: 2, slot: 4, value: 0 },
]

export function Drop({ balance, onCollect }: { balance: number; onCollect: () => void }) {
  const board = useRef<PlinkoHandle>(null)
  const [level, setLevel] = useState<1 | 2>(1)
  const [dropped, setDropped] = useState(0)
  const [landed, setLanded] = useState(0)
  const [total, setTotal] = useState(0)
  const [hint, setHint] = useState(S.tapBoard)
  const levelRef = useRef<1 | 2>(1)
  const next = useRef(0)
  const waiting = useRef(0) // drops asked for that wait for level 2
  const inFlight = useRef<Step[]>([])
  const done = landed === STEPS.length

  function release() {
    while (next.current < STEPS.length) {
      const step = STEPS[next.current]
      if (step.level > levelRef.current) return
      if (waiting.current <= 0) return
      waiting.current -= 1
      next.current += 1
      inFlight.current.push(step)
      board.current?.drop(step.slot)
      setDropped(next.current)
      if (waiting.current > 0) {
        // Bulk reveal: the next coin follows a moment later.
        window.setTimeout(release, 380)
        return
      }
    }
  }

  function dropOne() {
    if (next.current + waiting.current >= STEPS.length) return
    waiting.current += 1
    release()
  }

  function bulk() {
    waiting.current = STEPS.length - next.current
    release()
  }

  function onLand() {
    const step = inFlight.current.shift()
    if (!step) return
    setLanded((value) => value + 1)
    if (step.value === 'LVL') {
      levelRef.current = 2
      setLevel(2)
      setHint(S.hitLevelUp)
      window.setTimeout(() => {
        setHint(S.level2)
        release()
      }, 900)
    } else {
      setTotal((value) => value + (step.value as number))
      if (step.level === 2 && next.current === STEPS.length && inFlight.current.length === 0) setHint(S.dropSum)
    }
  }

  const remaining = STEPS.length - dropped

  return (
    <div className="screen">
      <div className="hero-bg dim" style={{ height: 300 }} />
      <ScreenHeader label={S.gameOfTheDay} title="Nova Drop" balance={balance} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div className="glass" style={{ height: 44, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent-gold)', fontVariantNumeric: 'tabular-nums' }}>{remaining}</span>
          <span className="t-label-s" style={{ letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>{S.remaining}</span>
        </div>
        <button className="glass-strong" onClick={bulk} disabled={remaining === 0} style={{ height: 44, borderRadius: 14, fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', opacity: remaining === 0 ? 0.4 : 1, border: '1px solid rgba(255,255,255,.14)' }}>{S.bulkReveal}</button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '12px 0 10px' }}>
        <span className="glass" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px 5px 6px', borderRadius: 999 }}>
          <Coin size={20} />
          <span key={total} className={total ? 'pop' : ''} style={{ fontSize: 14, fontWeight: 700, color: total ? 'var(--accent-gold)' : 'var(--text-secondary)' }}>{total ? f(S.plusPoints, { n: num(total) }) : `0 ${S.points}`}</span>
        </span>
        <span key={level} className="pop" style={{ background: 'var(--accent-cyan)', color: 'var(--cta-fg)', fontSize: 12, fontWeight: 800, letterSpacing: '0.06em', padding: '6px 12px', borderRadius: 999 }}>{S.level} {level}</span>
      </div>

      <button onClick={dropOne} disabled={remaining === 0} aria-label={S.tapBoard} style={{ position: 'relative', alignSelf: 'center', width: W + 24, maxWidth: '100%', padding: '12px 0', borderRadius: 26, border: `1.5px solid ${level === 2 ? 'var(--accent-gold)' : 'var(--accent-blue)'}`, background: 'radial-gradient(90% 70% at 50% 0%, rgba(47,107,255,.22), rgba(6,10,18,.9) 70%)', boxShadow: `0 0 36px ${level === 2 ? 'rgba(245,198,107,.3)' : 'rgba(47,107,255,.35)'}`, display: 'grid', placeItems: 'center', cursor: remaining ? 'pointer' : 'default', transition: 'border-color .4s, box-shadow .4s', overflow: 'hidden' }}>
        <PlinkoBoard ref={board} level={level} lvlUpLabel={S.lvlUp} onLand={onLand} />
      </button>

      <p className="t-body-s center" style={{ color: 'var(--text-secondary)', margin: '14px 0 0', minHeight: 40 }}>{hint}</p>

      <div className="bottom">
        {done ? <button className="cta pulse pop" onClick={onCollect}>{f(S.collectN, { n: 50 })}</button> : null}
        <FreeLine />
      </div>
    </div>
  )
}
