import { useEffect, useState, type ReactNode } from 'react'
import { lang } from '../study'
import { Avatar, Coin, Icon, Logo, S, art, f, num, useCountUp } from '../ui'
import { buzz } from './fx'
import { T, eur } from './strings'

export type Tx = { id: number; title: string; group: 'today' | 'yesterday' | 'week'; time: string; amount: number; points: number; kind: 'card' | 'in' | 'pot' }

const GROUPS: Tx['group'][] = ['today', 'yesterday', 'week']
const groupLabel = { today: T.today, yesterday: T.yesterday, week: T.thisWeek }

function TxIcon({ tx }: { tx: Tx }) {
  const style = { width: 42, height: 42, borderRadius: 999, display: 'grid', placeItems: 'center', flex: 'none' as const }
  if (tx.kind === 'pot') return <div style={{ ...style, background: 'rgba(87,234,238,.14)' }}><img className="art" src={art('ic-piggy.webp')} alt="" style={{ width: 30, height: 30 }} /></div>
  if (tx.kind === 'in') return <div style={{ ...style, background: 'rgba(86,210,152,.16)', color: 'var(--status-success)' }}><Icon name="arrow" size={18} /></div>
  return <div style={{ ...style, background: 'rgba(255,255,255,.08)', fontWeight: 700, fontSize: 16 }}>{tx.title.charAt(0)}</div>
}

export function TxRow({ tx, fresh }: { tx: Tx; fresh?: boolean }) {
  return (
    <div className={fresh ? 'tx-new' : ''} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', margin: fresh ? '0 -8px' : undefined, paddingLeft: fresh ? 8 : 0, paddingRight: fresh ? 8 : 0 }}>
      <TxIcon tx={tx} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="t-body-m" style={{ fontWeight: 500 }}>{tx.title}</div>
        <div className="t-label-s faint">{tx.time}</div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div className="t-body-m" style={{ fontWeight: 600, color: tx.amount > 0 ? 'var(--status-success)' : undefined, fontVariantNumeric: 'tabular-nums' }}>{eur(tx.amount, true)}</div>
        {tx.points > 0 && <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, color: 'var(--accent-cyan)' }}><Coin size={12} />+{tx.points} {T.pointsShort}</div>}
      </div>
    </div>
  )
}

function Title({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '24px 0 6px' }}>
      <span className="t-body-l">{children}</span>
      {right}
    </div>
  )
}

function TopBar({ title }: { title?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 8 }}>
      <Logo size={34} />
      <span className="t-title-m" style={{ flex: 1 }}>{title}</span>
      <div className="glass" style={{ width: 40, height: 40, borderRadius: 999, display: 'grid', placeItems: 'center', color: 'var(--text-secondary)' }}><Icon name="bell" size={19} /></div>
      <Avatar />
    </div>
  )
}

type HomeProps = { account: number; pot: number; points: number; dailyDone: number; chestReady: boolean; potJackpot: number; txs: Tx[]; onPoints: () => void; onPayments: () => void }

export function BankHome({ account, pot, points, dailyDone, chestReady, potJackpot, txs, onPoints, onPayments }: HomeProps) {
  const shown = useCountUp(Math.round(account * 100))
  const jackpot = useCountUp(potJackpot, 1200)
  return (
    <div className="screen app-screen">
      <div className="hero-bg" style={{ height: 520 }} />
      <TopBar />
      <div className="t-title-l" style={{ marginTop: 18 }}>{T.hello}</div>

      <section className="glass" style={{ marginTop: 16, borderRadius: 'var(--radius-card-l)', padding: 20, position: 'relative', overflow: 'hidden' }}>
        <img className="art" src={art('nova-card.webp')} alt="" style={{ position: 'absolute', right: -40, top: 18, width: 170, transform: 'rotate(-14deg)', opacity: 0.9 }} />
        <div className="t-label muted">{T.mainAccount}</div>
        <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: '-0.02em', marginTop: 6, fontVariantNumeric: 'tabular-nums' }}>{eur(shown / 100)}</div>
        <div className="t-body-s muted" style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
          <img className="art" src={art('ic-piggy.webp')} alt="" style={{ width: 20, height: 20 }} /> {T.pot} {eur(pot)}
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', marginTop: 20 }}>
        {[
          { icon: 'plus', label: T.addMoney },
          { icon: 'arrow', label: T.send },
          { icon: 'wallet', label: T.pots },
          { icon: 'dots', label: T.more },
        ].map((action) => (
          <div key={action.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div className="glass" style={{ width: 52, height: 52, borderRadius: 999, display: 'grid', placeItems: 'center', color: 'var(--text-secondary)' }}><Icon name={action.icon} size={22} /></div>
            <span className="t-label">{action.label}</span>
          </div>
        ))}
      </div>

      {/* Nova Points, one tap away */}
      <button onClick={onPoints} className={`glass ${chestReady ? 'pulse-gold' : ''}`} style={{ marginTop: 22, borderRadius: 'var(--radius-card-l)', padding: 16, display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', borderColor: chestReady ? 'rgba(245,198,107,.6)' : undefined }}>
        <img className={`art ${chestReady ? 'float' : ''}`} src={art('ic-chest-closed.webp')} alt="" style={{ width: 64, height: 64 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Coin size={18} />
            <span className="t-body-l" style={{ fontVariantNumeric: 'tabular-nums' }}>{num(points)}</span>
            <span className="t-label muted">{S.novaPoints}</span>
          </div>
          <div className="t-label-s" style={{ marginTop: 4, color: chestReady ? 'var(--accent-gold)' : 'var(--text-secondary)' }}>{chestReady ? T.chestReady : f(T.pointsTeaser, { n: dailyDone })}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 4, marginTop: 8 }}>
            {[0, 1, 2].map((index) => <span key={index} className={`pip ${index < dailyDone ? 'on' : ''}`} />)}
          </div>
        </div>
        <span style={{ transform: 'rotate(180deg)', display: 'grid' }}><Icon name="back" size={18} color="var(--text-muted)" stroke={2} /></span>
      </button>
      <div className="t-label-s faint" style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
        <Coin size={14} tone="gold" /> {T.weeklyDraw} <span style={{ color: 'var(--accent-gold)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{num(jackpot)} {T.pointsShort}</span>
      </div>

      <Title right={<button className="t-label" style={{ color: 'var(--accent-cyan)' }} onClick={onPayments}>{T.seeAll}</button>}>{T.recent}</Title>
      <div>{txs.slice(0, 4).map((tx) => <TxRow key={tx.id} tx={tx} />)}</div>
    </div>
  )
}

type Merchant = { name: string; amount: number }
const MERCHANTS: Merchant[] = [
  { name: 'Café Central', amount: 4.2 },
  { name: 'Billa', amount: 18.65 },
  { name: 'Wiener Linien', amount: 2.4 },
  { name: 'Thalia', amount: 12.99 },
  { name: 'dm', amount: 7.85 },
]

export function Cards({ payCount, frozen, onFreeze, onPay }: { payCount: number; frozen: boolean; onFreeze: () => void; onPay: (merchant: Merchant) => void }) {
  const [paying, setPaying] = useState<null | 'hold' | 'done'>(null)
  const merchant = MERCHANTS[payCount % MERCHANTS.length]

  useEffect(() => {
    if (paying === 'hold') {
      const timer = window.setTimeout(() => {
        setPaying('done')
        buzz([30, 50, 30])
        onPay(merchant)
      }, 1500)
      return () => window.clearTimeout(timer)
    }
    if (paying === 'done') {
      const timer = window.setTimeout(() => setPaying(null), 2400)
      return () => window.clearTimeout(timer)
    }
  }, [paying]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="screen app-screen">
      <div className="hero-bg dim" style={{ height: 420 }} />
      <TopBar title={S.tabCards} />
      <div style={{ position: 'relative', marginTop: 24, filter: frozen ? 'grayscale(.9) brightness(.6)' : undefined, transition: 'filter .4s' }}>
        <img className="art" src={art('nova-card.webp')} alt="" style={{ width: '100%', borderRadius: 18 }} />
        <div style={{ position: 'absolute', left: '7%', top: '9%' }}><Logo size={40} /></div>
        <div style={{ position: 'absolute', left: '8%', bottom: '11%', fontSize: 15, fontWeight: 600, letterSpacing: '0.04em' }}>LENA KOCH</div>
        <div style={{ position: 'absolute', right: '8%', bottom: '11%', fontSize: 15, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>4821</div>
        {frozen && <div className="pop" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}><div className="glass-strong" style={{ width: 64, height: 64, borderRadius: 999, display: 'grid', placeItems: 'center' }}><Icon name="lock" size={28} /></div></div>}
      </div>
      <div className="center" style={{ marginTop: 12 }}>
        <div className="t-body-m" style={{ fontWeight: 500 }}>{frozen ? T.frozen : T.debitCard}</div>
        <div className="t-label-s faint">{T.validThru}</div>
      </div>

      <button className="cta" style={{ marginTop: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }} disabled={frozen || paying !== null} onClick={() => setPaying('hold')}>
        <img className="art" src={art('ic-pay.webp')} alt="" style={{ width: 30, height: 30 }} /> {T.payWithPhone}
      </button>
      <p className="t-label-s faint center" style={{ margin: '8px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Coin size={14} /> {T.earnHint}</p>

      <div className="glass" style={{ marginTop: 20, borderRadius: 'var(--radius-card)', padding: '4px 16px' }}>
        <SettingRow label={T.freeze} right={<Switch on={frozen} onClick={onFreeze} />} />
        <SettingRow label={T.limits} />
        <SettingRow label={T.pin} last />
      </div>

      {paying && (
        <div className="fade-in" style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0,0,0,.85)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div style={{ position: 'relative', width: 220, height: 220, display: 'grid', placeItems: 'center' }}>
            {paying === 'hold' && [0, 1, 2].map((index) => <span key={index} className="ring" style={{ animationDelay: `${index * 0.4}s` }} />)}
            {paying === 'hold' ? (
              <img className="art float" src={art('ic-pay.webp')} alt="" style={{ width: 170, height: 170 }} />
            ) : (
              <div className="pop" style={{ position: 'relative', width: 120, height: 120, borderRadius: 999, background: 'var(--status-success)', display: 'grid', placeItems: 'center', color: '#04140c' }}><span className="check-burst" /><Icon name="check" size={64} stroke={2.6} /></div>
            )}
          </div>
          {paying === 'hold' ? (
            <p className="t-body-l" style={{ marginTop: 18 }}>{T.holdNear}</p>
          ) : (
            <div className="center pop" style={{ marginTop: 18 }}>
              <div className="t-title-m">{f(T.paidAt, { amount: eur(merchant.amount), merchant: merchant.name })}</div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 12, color: 'var(--accent-cyan)', fontWeight: 600, fontSize: 17 }}><Coin size={22} /> {f(T.pointsEarned, { n: Math.max(1, Math.floor(merchant.amount / 2)) })}</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function Switch({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button role="switch" aria-checked={on} onClick={onClick} style={{ width: 50, height: 30, borderRadius: 999, padding: 3, background: on ? 'var(--accent-cyan)' : 'rgba(255,255,255,.2)', transition: 'background .25s', display: 'flex' }}>
      <span style={{ width: 24, height: 24, borderRadius: 999, background: '#fff', transform: on ? 'translateX(20px)' : 'none', transition: 'transform .25s' }} />
    </button>
  )
}

function SettingRow({ label, right, last }: { label: string; right?: ReactNode; last?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: last ? undefined : '1px solid var(--glass-stroke)' }}>
      <span className="t-body-m">{label}</span>
      {right ?? <span style={{ transform: 'rotate(180deg)', color: 'var(--text-muted)', display: 'grid' }}><Icon name="back" size={16} /></span>}
    </div>
  )
}

export function Payments({ txs, freshId }: { txs: Tx[]; freshId: number | null }) {
  return (
    <div className="screen app-screen">
      <div className="hero-bg dim" style={{ height: 320 }} />
      <TopBar title={T.payments} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 20 }}>
        <div className="cta" style={{ display: 'grid', placeItems: 'center', height: 48, fontSize: 15 }}>{T.sendMoney}</div>
        <div className="cta secondary" style={{ display: 'grid', placeItems: 'center', height: 48, fontSize: 15 }}>{T.request}</div>
      </div>
      {GROUPS.map((group) => {
        const rows = txs.filter((tx) => tx.group === group)
        if (!rows.length) return null
        return (
          <div key={group}>
            <Title>{groupLabel[group]}</Title>
            <div className="glass" style={{ borderRadius: 'var(--radius-card)', padding: '2px 14px' }}>
              {rows.map((tx) => <TxRow key={tx.id} tx={tx} fresh={tx.id === freshId} />)}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function Profile({ notify, onNotify }: { notify: boolean; onNotify: () => void }) {
  const other = lang === 'de' ? 'en' : 'de'
  const switchTo = () => {
    const url = new URL(window.location.href)
    url.searchParams.set('lang', other)
    window.location.href = url.toString()
  }
  return (
    <div className="screen app-screen">
      <div className="hero-bg dim" style={{ height: 360 }} />
      <TopBar title={T.profile} />
      <div className="center" style={{ marginTop: 28 }}>
        <div style={{ display: 'inline-block', transform: 'scale(1.9)', margin: '18px 0 26px' }}><Avatar /></div>
        <div className="t-title-l">Lena Koch</div>
        <div className="t-body-s muted" style={{ marginTop: 4 }}>{T.member}</div>
        <span style={{ display: 'inline-block', marginTop: 12, background: 'linear-gradient(180deg,#e9a979,#b86d3e)', color: '#2a1405', fontWeight: 600, fontSize: 13, padding: '5px 12px', borderRadius: 999 }}>{S.bronze}</span>
      </div>
      <div className="glass" style={{ marginTop: 24, borderRadius: 'var(--radius-card)', padding: '4px 16px' }}>
        <SettingRow label={T.personal} />
        <SettingRow label={T.security} />
        <SettingRow label={T.notifications} right={<Switch on={notify} onClick={onNotify} />} />
        <SettingRow label={T.language} right={<button className="t-body-m" style={{ color: 'var(--accent-cyan)' }} onClick={switchTo}>{T.langName}</button>} />
        <SettingRow label={T.help} last />
      </div>
    </div>
  )
}
