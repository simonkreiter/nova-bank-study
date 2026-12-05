import { useState, type ReactNode } from 'react'
import { Coach, Coin, Confetti, Icon, S, ScreenHeader, art, f, num } from '../ui'

// The guided tour (Figma R1 to R7): claim a mission, see the streak, the levels and the Marketplace, redeem
// an eSIM. Balance 1,290, +5 for the mission, minus 300 for the eSIM, ends on 995.

type Step = 'missions' | 'streak' | 'levels' | 'market' | 'sheet' | 'code'

export function Tour({ onFinish }: { onFinish: (balance: number) => void }) {
  const [step, setStep] = useState<Step>('missions')
  const [claimed, setClaimed] = useState(false)
  const balance = step === 'code' ? 995 : claimed ? 1295 : 1290

  if (step === 'code') return <EsimCode onFinish={() => onFinish(995)} />

  const titles: Record<Exclude<Step, 'code'>, string> = { missions: S.missions, streak: S.streak, levels: S.levels, market: S.marketplace, sheet: S.marketplace }
  const index = { missions: 1, streak: 2, levels: 3, market: 4, sheet: 4 }[step]

  return (
    <div className="screen">
      <div className="hero-bg dim" style={{ height: 260 }} />
      <ScreenHeader label={S.novaPoints} title={titles[step]} balance={balance} />
      <div key={step} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {step === 'missions' && <Missions claimed={claimed} onClaim={() => setClaimed(true)} />}
        {step === 'streak' && <Streak />}
        {step === 'levels' && <Levels />}
        {(step === 'market' || step === 'sheet') && <Market onEsim={() => setStep('sheet')} live={step === 'market'} />}
      </div>

      <div className="bottom">
        {step === 'missions' && claimed && <button className="cta pulse pop" onClick={() => setStep('streak')}>{S.nextStreak}</button>}
        {step === 'streak' && <button className="cta pulse" onClick={() => setStep('levels')}>{S.nextLevels}</button>}
        {step === 'levels' && <button className="cta pulse" onClick={() => setStep('market')}>{S.nextMarket}</button>}
        <p className="free" style={{ color: 'var(--accent-cyan)', fontWeight: 500 }}>{f(S.tourStep, { i: index })}</p>
      </div>

      {step === 'sheet' && <RedeemSheet onRedeem={() => setStep('code')} />}
    </div>
  )
}

function Chips({ items }: { items: string[] }) {
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
      {items.map((item, index) => (
        <span key={item} className={index ? 'glass' : ''} style={{ padding: '8px 14px', borderRadius: 999, fontSize: 14, fontWeight: 500, background: index ? undefined : '#fff', color: index ? 'var(--text-secondary)' : '#000' }}>{item}</span>
      ))}
    </div>
  )
}

function Card({ children, highlight, dim }: { children: ReactNode; highlight?: boolean; dim?: boolean }) {
  return (
    <div className="glass" style={{ borderRadius: 'var(--radius-card)', padding: 14, borderColor: highlight ? 'var(--accent-cyan)' : undefined, boxShadow: highlight ? '0 0 0 1px var(--accent-cyan), 0 0 24px rgba(87,234,238,.25)' : undefined, opacity: dim ? 0.55 : 1, transition: 'opacity .3s' }}>
      {children}
    </div>
  )
}

function Reward({ pts, xp }: { pts: number; xp: number }) {
  return (
    <span style={{ fontSize: 13, color: 'var(--accent-cyan)', fontWeight: 500 }}>
      +{num(pts)} {S.pts}&nbsp;&nbsp; <span style={{ color: 'var(--accent-lime)' }}>+{num(xp)} XP</span>
    </span>
  )
}

function Missions({ claimed, onClaim }: { claimed: boolean; onClaim: () => void }) {
  const rows = [
    { icon: 'card', title: S.m2, pts: 30, xp: 50, progress: 0.6, note: S.nOf5 },
    { icon: 'wallet', title: S.m3, pts: 30, xp: 80, progress: 0, note: S.notStarted },
    { icon: 'briefcase', title: S.m4, pts: 50, xp: 150, progress: 0, note: S.notStarted },
    { icon: 'users', title: S.m5, pts: 100, xp: 200, progress: 0, note: S.notStarted },
  ]
  return (
    <>
      <Chips items={[S.filterAll, S.filterCard, S.filterSave, S.filterFriends]} />
      <div style={{ position: 'relative' }}>
        {claimed && <Confetti pieces={24} />}
        <Card highlight={!claimed}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <IconBox name="bell" />
            <div style={{ flex: 1 }}>
              <div className="t-body-m" style={{ fontWeight: 500 }}>{S.m1}</div>
              <Reward pts={5} xp={10} />
            </div>
            {claimed ? (
              <span className="pop" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 14, fontWeight: 600, color: 'var(--status-success)' }}><Icon name="check" size={16} /> {S.claimed}</span>
            ) : (
              <button onClick={onClaim} className="pulse" style={{ background: 'var(--accent-cyan)', color: '#000', fontWeight: 600, fontSize: 14, padding: '8px 16px', borderRadius: 999 }}>{S.claim}</button>
            )}
          </div>
        </Card>
      </div>
      {!claimed && <div><Coach>{S.tapClaim}</Coach></div>}
      {claimed && (
        <div className="pop t-body-m" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Coin size={20} /> {S.claimedToast}</div>
      )}
      {rows.map((row) => (
        <Card key={row.title} dim>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <IconBox name={row.icon} />
            <div style={{ flex: 1 }}>
              <div className="t-body-m" style={{ fontWeight: 500 }}>{row.title}</div>
              <Reward pts={row.pts} xp={row.xp} />
            </div>
          </div>
          <div style={{ height: 4, borderRadius: 9, background: 'rgba(255,255,255,.12)', margin: '12px 0 8px' }}>
            <div style={{ width: `${row.progress * 100}%`, height: '100%', borderRadius: 9, background: 'var(--accent-cyan)' }} />
          </div>
          <span className="t-label-s faint">{row.note}</span>
        </Card>
      ))}
    </>
  )
}

function IconBox({ name }: { name: string }) {
  return (
    <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,.08)', display: 'grid', placeItems: 'center', color: 'var(--text-secondary)' }}>
      <Icon name={name} size={20} />
    </div>
  )
}

export function Streak() {
  return (
    <>
      <div className="center" style={{ position: 'relative' }}>
        <img className="art float" src={art('art-streak.webp')} alt="" style={{ width: 190, height: 190, objectFit: 'cover', margin: '0 auto' }} />
        <div className="t-title-l" style={{ fontSize: 34, marginTop: 4 }}>{S.dayStreak}</div>
      </div>
      <Card>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6 }}>
          {S.days.map((day, index) => {
            const done = index < 6
            return (
              <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <span className="t-label-s faint">{day}</span>
                <span style={{ width: 34, height: 34, borderRadius: 999, display: 'grid', placeItems: 'center', background: done ? 'linear-gradient(160deg,#ffd27a,#f08a3c)' : 'transparent', border: done ? undefined : '1.5px dashed var(--accent-cyan)', color: done ? '#2a1405' : 'var(--accent-cyan)' }}>
                  {done ? <Icon name="flame" size={17} /> : <span style={{ fontSize: 11, fontWeight: 700 }}>+10</span>}
                </span>
              </div>
            )
          })}
        </div>
      </Card>
      <Card>
        <div className="t-body-l" style={{ color: 'var(--accent-cyan)' }}>{S.oneMoreDay}</div>
        <p className="t-body-s muted" style={{ margin: '6px 0 0' }}>{S.streakRule}</p>
      </Card>
    </>
  )
}

export function Levels() {
  const tiers = [
    { name: S.bronze, perk: S.earnRate, tag: S.now, colour: 'linear-gradient(160deg,#e9a979,#b86d3e)', active: true },
    { name: S.silver, perk: S.silverPerk, tag: `${num(1500)} XP`, colour: 'linear-gradient(160deg,#f2f6f9,#9eabb6)' },
    { name: S.gold, perk: S.goldPerk, tag: `${num(5000)} XP`, colour: 'linear-gradient(160deg,#ffe7a6,#c98d27)' },
  ]
  return (
    <>
      <div className="center">
        <img className="art float" src={art('art-levels.webp')} alt="" style={{ width: 170, height: 170, objectFit: 'cover', margin: '0 auto' }} />
        <div className="t-title-m">{S.levelNow}</div>
        <div style={{ height: 6, borderRadius: 9, background: 'rgba(255,255,255,.14)', margin: '12px 24px 0', overflow: 'hidden' }}>
          <div style={{ width: `${(1240 / 1500) * 100}%`, height: '100%', background: 'linear-gradient(90deg,#f5c66b,#ffe3a1)' }} />
        </div>
      </div>
      {tiers.map((tier) => (
        <Card key={tier.name} highlight={tier.active}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 40, height: 40, borderRadius: 12, background: tier.colour, display: 'grid', placeItems: 'center', color: '#1a1206' }}><Icon name="trophy" size={20} /></span>
            <div style={{ flex: 1 }}>
              <div className="t-body-l">{tier.name}</div>
              <div className="t-body-s muted">{tier.perk}</div>
            </div>
            <span className="t-label" style={{ color: tier.active ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>{tier.tag}</span>
          </div>
        </Card>
      ))}
      <p className="t-label-s faint center" style={{ margin: 0 }}>{S.xpNote}</p>
    </>
  )
}

const ITEMS = [
  { key: 'esim', title: S.esim, price: 300, art: 'art-esim.webp' },
  { key: 'coffee', title: S.coffee, price: 300, art: 'art-coffee.webp' },
  { key: 'lounge', title: S.lounge, price: 2500, art: 'art-lounge.webp' },
  { key: 'train', title: S.train, price: 1000, art: 'art-train.webp' },
]

export function Market({ onEsim, live }: { onEsim: () => void; live: boolean }) {
  return (
    <>
      <Chips items={[S.filterAll, S.catData, S.catFood, S.catTravel]} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {ITEMS.map((item) => {
          const target = item.key === 'esim'
          return (
            <button key={item.key} onClick={target && live ? onEsim : undefined} disabled={!target || !live} className={`glass ${target && live ? 'pulse' : ''}`} style={{ borderRadius: 'var(--radius-card)', padding: 10, textAlign: 'left', borderColor: target ? 'var(--accent-cyan)' : undefined, opacity: target ? 1 : 0.6 }}>
              <img className="art" src={art(item.art)} alt="" style={{ width: '100%', aspectRatio: '1.3', objectFit: 'cover', borderRadius: 12, background: '#0b1118' }} />
              <div className="t-body-m" style={{ fontWeight: 500, marginTop: 10 }}>{item.title}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, color: 'var(--accent-cyan)', fontWeight: 600, fontSize: 14 }}><Coin size={16} /> {num(item.price)} {S.pts}</div>
            </button>
          )
        })}
      </div>
      {live && <div><Coach>{S.tapEsim}</Coach></div>}
      <p className="t-label-s faint center" style={{ margin: '4px 0 0' }}>{S.smallPrint}</p>
    </>
  )
}

function RedeemSheet({ onRedeem }: { onRedeem: () => void }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 40, background: 'var(--overlay-scrim)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} className="fade-in">
      <div style={{ width: 'min(100%,430px)', background: '#14181e', borderRadius: '32px 32px 0 0', padding: '12px 20px calc(20px + env(safe-area-inset-bottom))', animation: 'sheet .35s cubic-bezier(.2,.9,.3,1) both' }}>
        <div style={{ width: 40, height: 4, borderRadius: 9, background: 'rgba(255,255,255,.25)', margin: '0 auto 16px' }} />
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <img className="art" src={art('art-esim.webp')} alt="" style={{ width: 84, height: 84, objectFit: 'cover', borderRadius: 16 }} />
          <div>
            <div className="t-title-m">{S.esim}</div>
            <div className="t-body-s muted" style={{ marginTop: 4 }}>{S.esimInfo}</div>
          </div>
        </div>
        <div className="glass" style={{ borderRadius: 16, padding: '4px 14px', margin: '18px 0' }}>
          {[[S.price, `${num(300)} ${S.points}`], [S.balanceAfter, `${num(995)} ${S.points}`]].map(([label, value]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0' }} className="t-body-m">
              <span className="muted">{label}</span><span style={{ fontWeight: 600 }}>{value}</span>
            </div>
          ))}
        </div>
        <button className="cta pulse" onClick={onRedeem}>{S.redeemFor}</button>
        <button className="cta secondary" disabled style={{ marginTop: 10, opacity: 0.5 }}>{S.cancel}</button>
      </div>
    </div>
  )
}

function EsimCode({ onFinish }: { onFinish: () => void }) {
  return (
    <div className="screen" style={{ overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(60% 40% at 50% 30%, rgba(87,234,238,.16), transparent 70%)' }} />
      <Confetti />
      <div className="pop center" style={{ marginTop: 80 }}>
        <img className="art float" src={art('art-esim.webp')} alt="" style={{ width: 260, height: 260, objectFit: 'cover', margin: '0 auto' }} />
        <div className="t-title-l" style={{ fontSize: 30, marginTop: 10 }}>{S.esimReady}</div>
        <div className="glass" style={{ margin: '22px auto 0', width: 'fit-content', padding: '14px 20px', borderRadius: 16, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 17, letterSpacing: '0.06em', color: 'var(--accent-cyan)' }}>NOVA-ESIM-7Q4K-2M9X</div>
        <p className="t-body-m muted" style={{ marginTop: 16 }}>{S.newBalance}</p>
      </div>
      <div className="bottom">
        <button className="cta pulse" onClick={onFinish}>{S.finishTour}</button>
      </div>
    </div>
  )
}
