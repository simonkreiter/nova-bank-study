import { useState, type ReactNode } from 'react'
import { ChestModal, flyCoins } from '../full/fx'
import { MissionsScreen, type Mission } from '../full/Points'
import { T } from '../full/strings'
import { Coach, Coin, Confetti, Icon, S, ScreenHeader, art, f, num } from '../ui'

// The guided tour: the missions screen of the full app (claim the last daily mission, open the daily chest with
// 50 points and a jackpot ticket), then the streak, the levels and the Marketplace, where the person redeems an eSIM.
// Balance 1,290, +10 for the mission, +50 from the chest, minus 300 for the eSIM, ends on 1,050.

type Step = 'missions' | 'streak' | 'levels' | 'market' | 'sheet' | 'code'
export const TOUR_END = 1050

const MISSIONS: Omit<Mission, 'claimed'>[] = [
  { id: 'dPlay', title: T.dPlay, art: 'ic-controller.webp', pts: 10, xp: 20, progress: 1, goal: 1, daily: true },
  { id: 'dPay', title: T.dPay, art: 'ic-pay.webp', pts: 10, xp: 20, progress: 1, goal: 1, daily: true },
  { id: 'dSave', title: T.dSave, art: 'ic-piggy.webp', pts: 10, xp: 20, progress: 1, goal: 1, daily: true },
  { id: 'wPay', title: T.wPay, art: 'ic-pay.webp', pts: 30, xp: 50, progress: 3, goal: 5, daily: false },
  { id: 'wSalary', title: T.wSalary, art: 'ic-salary.webp', pts: 50, xp: 150, progress: 0, goal: 1, daily: false, note: T.salaryNote },
  { id: 'wInvite', title: T.wInvite, art: 'ic-invite.webp', pts: 100, xp: 200, progress: 0, goal: 1, daily: false },
  { id: 'wNotify', title: T.wNotify, art: 'ic-bell.webp', pts: 5, xp: 10, progress: 0, goal: 1, daily: false },
]

export function Tour({ onFinish }: { onFinish: (balance: number) => void }) {
  const [step, setStep] = useState<Step>('missions')
  const [claimed, setClaimed] = useState(false)
  const [chest, setChest] = useState<'closed' | 'open' | 'done'>('closed')
  const [earned, setEarned] = useState(0)
  const balance = step === 'code' ? TOUR_END : 1290 + earned

  if (step === 'code') return <EsimCode onFinish={() => onFinish(TOUR_END)} />

  if (step === 'missions') {
    const missions: Mission[] = MISSIONS.map((mission) => ({ ...mission, claimed: mission.id === 'dPlay' || mission.id === 'dPay' || (mission.id === 'dSave' && claimed) }))
    const dailyDone = claimed ? 3 : 2
    return (
      <>
        <MissionsScreen
          balance={balance} missions={missions} dailyDone={dailyDone} chestReady={claimed && chest === 'closed'} chestOpened={chest === 'done'}
          onClaim={(_, button) => { setClaimed(true); flyCoins(button); window.setTimeout(() => setEarned((value) => value + 10), 650) }}
          onChest={() => setChest('open')}
        />
        <div className="bottom">
          {chest === 'done' ? (
            <button className="cta pulse pop" onClick={() => setStep('streak')}>{S.nextStreak}</button>
          ) : (
            <div><Coach>{claimed ? S.tapChest : S.tapClaim}</Coach></div>
          )}
          <p className="free" style={{ color: 'var(--accent-cyan)', fontWeight: 500 }}>{f(S.tourStep, { i: 1 })}</p>
        </div>
        {chest === 'open' && <ChestModal onCollect={(button) => { setChest('done'); flyCoins(button); window.setTimeout(() => setEarned((value) => value + 50), 650) }} />}
      </>
    )
  }

  const titles: Record<'streak' | 'levels' | 'market' | 'sheet', string> = { streak: S.streak, levels: S.levels, market: S.marketplace, sheet: S.marketplace }
  const index = { streak: 2, levels: 3, market: 4, sheet: 4 }[step]

  return (
    <div className="screen">
      <div className="hero-bg dim" style={{ height: 260 }} />
      <ScreenHeader label={S.novaPoints} title={titles[step]} balance={balance} />
      <div key={step} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {step === 'streak' && <Streak />}
        {step === 'levels' && <Levels />}
        {(step === 'market' || step === 'sheet') && <Market onEsim={() => setStep('sheet')} live={step === 'market'} />}
      </div>

      <div className="bottom">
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
          {[[S.price, `${num(300)} ${S.points}`], [S.balanceAfter, `${num(TOUR_END)} ${S.points}`]].map(([label, value]) => (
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
