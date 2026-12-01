import { useState } from 'react'
import { Foil } from '../games/foil'
import { Coin, FreeLine, S, ScreenHeader, art, f } from '../ui'

// Nova Scratch (Figma C1 to C3). The scratch surface is the Low6 one from the hub (Game 0.1 core gameplay):
// a canvas foil rubbed off with the bristle brush, coverage counted on a 24 grid, done once the three
// matching panels are 60 % clear or the card 90 %. Under the foil, a fixed card for the study: three times +50
// on the diagonal, the other values at most twice.

const PANELS = ['+50', '+10', '+20', '+20', '+50', '+5', '+10', '+5', '+50']
const TARGETS = [0, 4, 8]

export function Scratch({ balance, onCollect }: { balance: number; onCollect: () => void }) {
  const [touched, setTouched] = useState(false)
  const [cleared, setCleared] = useState(false)

  return (
    <div className="screen">
      <div className="hero-bg dim" style={{ height: 360 }} />
      <ScreenHeader label={S.gameOfTheDay} title="Nova Scratch" balance={balance} />

      <div style={{ position: 'relative', width: 'min(100%, 340px)', aspectRatio: '0.92', margin: '18px auto 0', padding: 10, borderRadius: 26, background: 'linear-gradient(160deg,#f5c66b,#57eaee 45%,#2f6bff 70%,#f5c66b)', boxShadow: '0 0 40px rgba(87,234,238,.35), 0 0 0 1px rgba(255,255,255,.2) inset' }}>
        <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 18, overflow: 'hidden', background: 'radial-gradient(120% 90% at 50% 0%, #10314a, #060b12 70%)' }}>
          {/* What the foil hides */}
          <div style={{ position: 'absolute', inset: 10, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gridTemplateRows: 'repeat(3,1fr)', gap: 8 }}>
            {PANELS.map((label, index) => {
              const win = cleared && TARGETS.includes(index)
              return (
                <div key={index} className={win ? 'pop' : ''} style={{ animationDelay: `${TARGETS.indexOf(index) * 0.12}s`, borderRadius: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, background: win ? 'linear-gradient(170deg,#ffe7a6,#f5c66b 55%,#c98d27)' : 'rgba(255,255,255,.06)', border: `1px solid ${win ? 'rgba(255,240,200,.9)' : 'rgba(255,255,255,.1)'}`, boxShadow: win ? '0 0 24px rgba(245,198,107,.55)' : undefined, opacity: cleared && !win ? 0.5 : 1, transition: 'opacity .4s' }}>
                  <Coin size={30} tone={win ? 'cyan' : 'cyan'} />
                  <span style={{ fontSize: 20, fontWeight: 700, color: win ? '#2a1a02' : '#fff', letterSpacing: '-0.01em' }}>{label}</span>
                </div>
              )
            })}
          </div>

          <Foil targets={TARGETS} lifted={cleared} texture={art('scratch-foil.jpg')} brush="bristle" onTouch={() => setTouched(true)} onCleared={() => setCleared(true)} />

          {/* The label printed on the foil, gone at the first stroke */}
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none', opacity: touched ? 0 : 1, transition: 'opacity .3s' }}>
            <span style={{ fontSize: 20, fontWeight: 700, color: 'rgba(40,52,64,.55)', textShadow: '0 1px 0 rgba(255,255,255,.6)' }}>{S.scratchHere}</span>
          </div>
        </div>
      </div>

      <div className="center" style={{ marginTop: 22, minHeight: 44 }}>
        {cleared ? (
          <p className="t-body-l pop" style={{ margin: 0 }}>{S.threeOfAKind}</p>
        ) : touched ? (
          <p className="t-body-s muted" style={{ margin: 0 }}>{S.keepScratching}</p>
        ) : (
          <p className="t-body-s muted" style={{ margin: 0 }}>{S.scratchPool}<br />{S.scratchNotEvery}</p>
        )}
      </div>

      <div className="bottom">
        {cleared ? (
          <button className="cta pulse" onClick={onCollect}>{f(S.collectN, { n: 50 })}</button>
        ) : (
          <button className="cta secondary" onClick={() => setCleared(true)}>{S.revealAll}</button>
        )}
        <FreeLine />
      </div>
    </div>
  )
}
