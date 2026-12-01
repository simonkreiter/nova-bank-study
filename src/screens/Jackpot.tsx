import { Coin, FreeLine, S, ScreenHeader, art, num } from '../ui'

// The jackpot add-on (Figma J1): open after today's game, free to enter, no draw date, no countdown.
export function Jackpot({ balance, onChoose }: { balance: number; onChoose: (entered: boolean) => void }) {
  return (
    <div className="screen">
      <div className="hero-bg dim" />
      <ScreenHeader label={S.addOn} title={S.jackpot} balance={balance} />
      <div className="center pop" style={{ marginTop: 10 }}>
        <img className="art float" src={art('art-jackpot.webp')} alt="" style={{ width: 250, height: 250, objectFit: 'cover', margin: '0 auto' }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 4 }}>
          <Coin size={40} tone="gold" />
          <span className="t-display" style={{ color: 'var(--accent-gold)', textShadow: '0 0 30px rgba(245,198,107,.35)' }}>{num(10000)}</span>
        </div>
        <p className="t-body-m" style={{ margin: '18px 12px 0', lineHeight: 1.5 }}>
          {S.jackpotText1}
          <br />
          <span className="muted">{S.jackpotText2}</span>
        </p>
      </div>
      <div className="bottom">
        <button className="cta pulse" onClick={() => onChoose(true)}>{S.enterJackpot}</button>
        <button className="cta secondary" style={{ marginTop: 10 }} onClick={() => onChoose(false)}>{S.notToday}</button>
        <FreeLine text={S.jackpotFree} />
      </div>
    </div>
  )
}
